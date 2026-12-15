import type { Payload, PayloadRequest } from 'payload'

import { revalidatePath } from 'next/cache'

import { type Column, SPECS } from './columns'
import { parseCsv, toCsv } from './csv'
import type {
  BulkCollection,
  BulkOption,
  ImportResult,
  Preview,
  PreviewRow,
  RelationIssues,
  RelationMap,
  UnmatchedValue,
} from './types'

export const MAX_ROWS = 5000

export const NAMES: Record<BulkCollection, { one: string; many: string }> = {
  destinations: { one: 'destination', many: 'destinations' },
  universities: { one: 'university', many: 'universities' },
  programs: { one: 'program', many: 'programs' },
}

/* --------------------------------- text helpers -------------------------------- */

/** Lower case, no accents, straight quotes, single spaces. */
export const norm = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()

/** Only letters and digits: "Bachelor’s" → "bachelors". */
const alnum = (s: string) => norm(s).replace(/[^a-z0-9]/g, '')

function levenshtein(a: string, b: string): number {
  if (a === b) return 0
  if (!a.length) return b.length
  if (!b.length) return a.length
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    }
    prev = cur
  }
  return prev[b.length]
}

/** 0 … 1: how alike two names are. */
function similarity(a: string, b: string): number {
  const x = alnum(a)
  const y = alnum(b)
  if (!x || !y) return 0
  let score = 1 - levenshtein(x, y) / Math.max(x.length, y.length)
  if (x.includes(y) || y.includes(x)) score = Math.max(score, 0.75)
  // Shared words, e.g. "Toronto University" ~ "University of Toronto".
  const wa = new Set(norm(a).split(/[^a-z0-9]+/).filter((w) => w.length > 2))
  const wb = norm(b).split(/[^a-z0-9]+/).filter((w) => w.length > 2)
  if (wa.size && wb.length) {
    const shared = wb.filter((w) => wa.has(w)).length
    score = Math.max(score, shared / Math.max(wa.size, wb.length))
  }
  return score
}

const getPath = (obj: unknown, path: string): unknown =>
  path.split('.').reduce<unknown>((o, k) => (o && typeof o === 'object' ? (o as Record<string, unknown>)[k] : undefined), obj)

function setPath(obj: Record<string, unknown>, path: string, value: unknown) {
  const keys = path.split('.')
  let o = obj
  keys.slice(0, -1).forEach((k) => {
    if (!o[k] || typeof o[k] !== 'object') o[k] = {}
    o = o[k] as Record<string, unknown>
  })
  o[keys[keys.length - 1]] = value
}

const idOf = (v: unknown): number | undefined => {
  const id = v && typeof v === 'object' ? (v as { id?: unknown }).id : v
  return typeof id === 'number' ? id : typeof id === 'string' && /^\d+$/.test(id) ? Number(id) : undefined
}

/* ---------------------------------- cell parsing ---------------------------------- */

const TRUE = ['yes', 'y', 'true', '1', 'on', 'active', 'visible', 'x', '✓', 'হ্যাঁ']
const FALSE = ['no', 'n', 'false', '0', 'off', 'inactive', 'hidden', 'না']

function parseNumber(v: string): number | null {
  let s = v.replace(/[\s$€£৳%]|usd|bdt|months?/gi, '')
  // "6,5" is a decimal comma; "12,000" is a thousands separator.
  s = /^-?\d+,\d{1,2}$/.test(s) ? s.replace(',', '.') : s.replace(/,/g, '')
  if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(s)) return null
  return Number(s)
}

function matchOption(options: { label: string; value: string }[], token: string): string | null {
  const a = alnum(token)
  if (!a) return null
  const exact = options.find((o) => alnum(o.value) === a || alnum(o.label) === a)
  if (exact) return exact.value
  if (a.length < 3) return null
  // "Master" → Master’s, "September" → Sep.
  const close = options.filter((o) =>
    [o.value, o.label].some((x) => {
      const b = alnum(x)
      return b.startsWith(a) || a.startsWith(b)
    }),
  )
  return close.length === 1 ? close[0].value : null
}

type Parsed = { value?: unknown; error?: string }

/** Turns one cell into a field value. `undefined` means "leave the field as it is". */
function parseCell(col: Column, raw: string, updating: boolean): Parsed {
  const v = raw.trim()
  if (!v) {
    if (col.kind === 'boolean' || !updating) return {}
    if (col.required) return { error: `${col.label} cannot be empty.` }
    return { value: col.kind === 'list' || col.kind === 'multiselect' ? [] : null }
  }

  switch (col.kind) {
    case 'number': {
      const n = parseNumber(v)
      if (n === null) return { error: `${col.label}: “${v}” is not a number.` }
      if (col.min !== undefined && n < col.min) return { error: `${col.label} must be at least ${col.min}.` }
      if (col.max !== undefined && n > col.max) return { error: `${col.label} must be at most ${col.max}.` }
      return { value: n }
    }
    case 'boolean': {
      const b = norm(v)
      if (TRUE.includes(b)) return { value: true }
      if (FALSE.includes(b)) return { value: false }
      return { error: `${col.label}: write yes or no (not “${v}”).` }
    }
    case 'select': {
      const value = matchOption(col.options || [], v)
      if (value) return { value }
      return {
        error: `${col.label}: “${v}” is not one of ${(col.options || []).map((o) => o.label).join(', ')}.`,
      }
    }
    case 'multiselect': {
      const values: string[] = []
      for (const token of v.split(/[,;|/\n\s]+/).filter(Boolean)) {
        const value = matchOption(col.options || [], token)
        if (!value) return { error: `${col.label}: “${token}” is not one of ${(col.options || []).map((o) => o.label).join(', ')}.` }
        if (!values.includes(value)) values.push(value)
      }
      return { value: values }
    }
    case 'list': {
      let items = v.split(/\r?\n/)
      if (items.length === 1) items = v.split(/\s+\|\s+|\|/)
      return {
        value: items.map((s) => s.trim()).filter(Boolean).map((s) => ({ [col.itemKey || 'value']: s })),
      }
    }
    default: {
      if (col.url) {
        try {
          const u = new URL(v)
          if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new Error()
        } catch {
          return { error: `${col.label}: “${v}” is not a full link (https://…).` }
        }
      }
      return { value: raw.replace(/^\s+|\s+$/g, '') }
    }
  }
}

/** Writes a field value as a cell. */
function formatCell(col: Column, v: unknown): string | number {
  if (v === null || v === undefined) return ''
  switch (col.kind) {
    case 'relation':
      return v && typeof v === 'object' ? String((v as { name?: string }).name ?? idOf(v) ?? '') : String(v)
    case 'boolean':
      return v ? 'yes' : 'no'
    case 'select':
      return col.options?.find((o) => o.value === v)?.label ?? String(v)
    case 'multiselect':
      return Array.isArray(v) ? v.map((x) => col.options?.find((o) => o.value === x)?.label ?? x).join(', ') : ''
    case 'list':
      return Array.isArray(v)
        ? v
            .map((i) => (i && typeof i === 'object' ? (i as Record<string, unknown>)[col.itemKey || 'value'] : i))
            .filter(Boolean)
            .join('\n')
        : ''
    case 'number':
      return typeof v === 'number' ? v : ''
    default:
      return String(v)
  }
}

/* ------------------------------------- export ------------------------------------- */

/** All records as CSV (or only the header row for a blank template). */
export async function exportCsv(payload: Payload, slug: BulkCollection, template = false): Promise<string> {
  const spec = SPECS[slug]
  const header = ['id', ...spec.columns.map((c) => c.key)]
  if (template) return toCsv([header])

  const { docs } = await payload.find({
    collection: slug,
    depth: 1,
    pagination: false,
    sort: slug === 'destinations' ? 'displayOrder' : 'id',
    overrideAccess: true,
  })
  return toCsv([
    header,
    ...docs.map((doc) => [doc.id, ...spec.columns.map((c) => formatCell(c, getPath(doc, c.key)))]),
  ])
}

/** Column help shown before uploading. */
export const describeColumns = (slug: BulkCollection) => [
  { key: 'id', label: 'ID', required: false, hint: 'Leave empty to add a new record; keep it to update that record.' },
  ...SPECS[slug].columns.map((c) => ({
    key: c.key,
    label: c.label,
    required: Boolean(c.required),
    hint:
      c.hint ??
      (c.kind === 'relation'
        ? `Name of the ${c.relationTo === 'destinations' ? 'destination' : 'university'}.`
        : c.kind === 'select'
          ? `One of: ${c.options?.map((o) => o.label).join(', ')}.`
          : c.kind === 'boolean'
            ? 'yes or no.'
            : c.kind === 'number'
              ? `A number${c.min !== undefined && c.max !== undefined ? ` from ${c.min} to ${c.max}` : ''}.`
              : c.url
                ? 'A full link starting with https://'
                : undefined),
  })),
]

/* ------------------------------------ analysis ------------------------------------ */

type Ref = { id: number; label: string; hint?: string; keys: string[]; country?: number }

type RefIndex = {
  list: Ref[]
  byId: Map<number, Ref>
  byName: Map<string, Ref[]>
  byAlnum: Map<string, Ref[]>
}

function indexRefs(list: Ref[]): RefIndex {
  const byName = new Map<string, Ref[]>()
  const byAlnum = new Map<string, Ref[]>()
  const add = (m: Map<string, Ref[]>, k: string, r: Ref) => {
    if (!k) return
    const arr = m.get(k) || []
    if (!arr.includes(r)) arr.push(r)
    m.set(k, arr)
  }
  for (const r of list) {
    for (const k of r.keys) {
      add(byName, norm(k), r)
      add(byAlnum, alnum(k), r)
    }
  }
  return { list, byId: new Map(list.map((r) => [r.id, r])), byName, byAlnum }
}

async function loadRefs(payload: Payload) {
  const [dest, uni] = await Promise.all([
    payload.find({
      collection: 'destinations',
      depth: 0,
      pagination: false,
      sort: 'name',
      select: { name: true, slug: true, mapName: true },
      overrideAccess: true,
    }),
    payload.find({
      collection: 'universities',
      depth: 0,
      pagination: false,
      sort: 'name',
      select: { name: true, slug: true, abbreviation: true, country: true },
      overrideAccess: true,
    }),
  ])
  const destinations = indexRefs(
    dest.docs.map((d) => ({
      id: d.id,
      label: d.name,
      keys: [d.name, d.slug || '', d.mapName || ''].filter(Boolean),
    })),
  )
  const universities = indexRefs(
    uni.docs.map((u) => {
      const country = idOf(u.country)
      return {
        id: u.id,
        label: u.abbreviation ? `${u.name} (${u.abbreviation})` : u.name,
        hint: country ? destinations.byId.get(country)?.label : undefined,
        keys: [u.name, u.slug || '', u.abbreviation || ''].filter(Boolean),
        country,
      }
    }),
  )
  return { destinations, universities }
}

/** Finds the record a typed value means. Several hits (same name) are narrowed by country. */
function lookup(index: RefIndex, raw: string, country?: number): { ref?: Ref; candidates: Ref[] } {
  const v = raw.trim()
  if (/^\d+$/.test(v) && index.byId.has(Number(v))) return { ref: index.byId.get(Number(v)), candidates: [] }
  let hits = index.byName.get(norm(v)) || index.byAlnum.get(alnum(v)) || []
  if (hits.length > 1 && country) {
    const same = hits.filter((r) => r.country === country)
    if (same.length) hits = same
  }
  return hits.length === 1 ? { ref: hits[0], candidates: [] } : { candidates: hits }
}

function suggest(index: RefIndex, raw: string, country?: number): number[] {
  return index.list
    .map((r) => ({
      id: r.id,
      score: Math.max(...r.keys.map((k) => similarity(raw, k))) + (country && r.country === country ? 0.15 : 0),
    }))
    .filter((s) => s.score >= 0.45)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((s) => s.id)
}

const toOptions = (index: RefIndex): BulkOption[] =>
  index.list.map((r) => ({ id: r.id, label: r.label, ...(r.hint ? { hint: r.hint } : {}) }))

export type PreparedRow = {
  row: number
  id?: number
  title: string
  data: Record<string, unknown>
  ok: boolean
}

type Analysis = { preview: Preview; prepared: PreparedRow[] }

const headerKey = (h: string) => alnum(h)

/**
 * Reads a CSV file and works out what importing it would do, row by row:
 * add or update, the values to save, and problems. Relation values (country,
 * university …) are matched by ID, name, slug or abbreviation; values that
 * do not match are listed so the user can choose the right record (`map`).
 */
export async function analyze(
  req: PayloadRequest,
  slug: BulkCollection,
  csvText: string,
  map: RelationMap = {},
  perms: { create: boolean; update: boolean } = { create: true, update: true },
): Promise<Analysis> {
  const { payload } = req
  const spec = SPECS[slug]
  const name = NAMES[slug]
  const fileErrors: string[] = []
  const empty = (errors: string[]): Analysis => ({
    preview: {
      collection: slug,
      total: 0,
      columns: [],
      ignoredColumns: [],
      rows: [],
      relations: [],
      counts: { create: 0, update: 0, ready: 0, blocked: 0 },
      fileErrors: errors,
    },
    prepared: [],
  })

  const table = parseCsv(csvText)
  if (table.length < 2) return empty(['The file has no rows to import. Row 1 must be the column names.'])
  if (table.length - 1 > MAX_ROWS) return empty([`The file has ${table.length - 1} rows; at most ${MAX_ROWS} can be imported at once.`])

  /* Columns */
  const [header, ...body] = table
  const colAt = new Map<number, Column>()
  let idAt = -1
  const ignoredColumns: string[] = []
  const seen = new Set<string>()
  header.forEach((h, i) => {
    const k = headerKey(h)
    if (!k) return
    if (k === 'id') {
      idAt = i
      return
    }
    const col = spec.columns.find((c) => headerKey(c.key) === k || headerKey(c.label) === k)
    if (!col) return void ignoredColumns.push(h.trim())
    if (seen.has(col.key)) return void fileErrors.push(`The column “${h.trim()}” appears twice.`)
    seen.add(col.key)
    colAt.set(i, col)
  })
  const present = new Set([...colAt.values()].map((c) => c.key))
  // Without an id column every row is new, so the name is needed.
  if (!present.has(spec.titleKey) && idAt < 0) {
    const title = spec.columns.find((c) => c.key === spec.titleKey)!
    fileErrors.push(`The file needs a “${title.key}” column (${title.label}). Download the template to see the columns.`)
  }
  if (fileErrors.length) return empty(fileErrors)

  /* Records the file points to */
  const refs = await loadRefs(payload)
  const indexOf = (c: Column) => (c.relationTo === 'universities' ? refs.universities : refs.destinations)

  const ids = [
    ...new Set(
      body
        .map((r) => (idAt >= 0 ? (r[idAt] || '').trim() : ''))
        .filter((v) => /^\d+$/.test(v))
        .map(Number),
    ),
  ]
  const existing = new Map<number, Record<string, unknown>>()
  if (ids.length) {
    const { docs } = await payload.find({
      collection: slug,
      where: { id: { in: ids } },
      depth: 0,
      pagination: false,
      overrideAccess: true,
    })
    docs.forEach((d) => existing.set(d.id, d as unknown as Record<string, unknown>))
  }

  // To warn about duplicates when adding.
  const dupKey = (data: Record<string, unknown>) => {
    const title = norm(String(data[spec.titleKey] ?? ''))
    if (slug === 'universities') return `${title}|${idOf(data.country) ?? ''}`
    if (slug === 'programs') return `${title}|${idOf(data.university) ?? ''}|${data.level ?? ''}`
    return title
  }
  const known = new Map<string, number>()
  if (slug === 'destinations') refs.destinations.list.forEach((r) => known.set(norm(r.label), r.id))
  else if (slug === 'universities') {
    const { docs } = await payload.find({
      collection: 'universities',
      depth: 0,
      pagination: false,
      select: { name: true, country: true },
      overrideAccess: true,
    })
    docs.forEach((d) => known.set(dupKey(d as unknown as Record<string, unknown>), d.id))
  } else {
    const { docs } = await payload.find({
      collection: 'programs',
      depth: 0,
      pagination: false,
      select: { program: true, university: true, level: true },
      overrideAccess: true,
    })
    docs.forEach((d) => known.set(dupKey(d as unknown as Record<string, unknown>), d.id))
  }
  const inFile = new Map<string, number>()

  /* Chosen matches, by normalised typed value */
  const chosen = (field: string, raw: string): number | undefined => {
    const m = map[field]
    if (!m) return undefined
    for (const [k, v] of Object.entries(m)) if (norm(k) === norm(raw) && typeof v === 'number') return v
    return undefined
  }
  const unmatched = new Map<string, Map<string, UnmatchedValue>>()
  const noteUnmatched = (col: Column, raw: string, rowNo: number, candidates: Ref[], country?: number, pick?: number) => {
    const byRaw = unmatched.get(col.key) || new Map<string, UnmatchedValue>()
    unmatched.set(col.key, byRaw)
    const k = norm(raw)
    const entry = byRaw.get(k) || {
      raw: raw.trim(),
      rows: [],
      suggestions: candidates.length ? candidates.map((c) => c.id) : suggest(indexOf(col), raw, country),
      ...(candidates.length > 1 ? { ambiguous: true } : {}),
    }
    entry.rows.push(rowNo)
    if (pick !== undefined) entry.chosen = pick
    byRaw.set(k, entry)
  }

  const rows: PreviewRow[] = []
  const prepared: PreparedRow[] = []

  body.forEach((cells, i) => {
    const rowNo = i + 2
    const errors: string[] = []
    const warnings: string[] = []
    const needsMatch: string[] = []
    const data: Record<string, unknown> = {}
    const shown: Record<string, string> = {}

    /* Add or update? */
    const rawId = idAt >= 0 ? (cells[idAt] || '').trim() : ''
    let id: number | undefined
    let before: Record<string, unknown> | undefined
    if (rawId) {
      if (!/^\d+$/.test(rawId)) errors.push(`ID “${rawId}” is not a number.`)
      else {
        id = Number(rawId)
        before = existing.get(id)
        if (!before) errors.push(`There is no ${name.one} with ID ${id}. Clear the ID to add it as new.`)
      }
    }
    const updating = Boolean(id)
    if (updating && !perms.update) errors.push(`You don’t have permission to change ${name.many}.`)
    if (!updating && !perms.create) errors.push(`You don’t have permission to add ${name.many}.`)

    /* Plain fields first, then relations (the destination helps find the university). */
    const entries = [...colAt.entries()].sort(
      ([, a], [, b]) => Number(a.kind === 'relation') - Number(b.kind === 'relation'),
    )
    for (const [at, col] of entries) {
      const raw = cells[at] ?? ''
      if (col.kind !== 'relation') {
        const p = parseCell(col, raw, updating)
        if (p.error) errors.push(p.error)
        else if (p.value !== undefined) setPath(data, col.key, p.value)
        if (raw.trim()) shown[col.key] = col.kind === 'select' ? formatCell(col, p.value).toString() : raw.trim()
        continue
      }

      const v = raw.trim()
      if (!v) {
        if (updating && col.required) errors.push(`${col.label} cannot be empty.`)
        continue
      }
      const country = col.relationTo === 'universities' ? idOf(data.destination) : undefined
      const found = lookup(indexOf(col), v, country)
      const pick = found.ref ? undefined : chosen(col.key, v)
      const ref = found.ref ?? (pick !== undefined ? indexOf(col).byId.get(pick) : undefined)
      if (!found.ref) noteUnmatched(col, v, rowNo, found.candidates, country, ref ? pick : undefined)
      if (ref) {
        data[col.key] = ref.id
        shown[col.key] = ref.label
      } else {
        needsMatch.push(`${col.label} “${v}”`)
        shown[col.key] = v
      }
    }

    /* Programs: the destination follows from the university. */
    if (slug === 'programs') {
      const uniId = idOf(data.university) ?? idOf(before?.university)
      const uni = uniId ? refs.universities.byId.get(uniId) : undefined
      const destRaw = [...colAt.entries()].find(([, c]) => c.key === 'destination')
      const destTyped = destRaw ? (cells[destRaw[0]] || '').trim() : ''
      if (uni?.country && !destTyped && (!updating || data.university !== undefined)) {
        data.destination = uni.country
        shown.destination = refs.destinations.byId.get(uni.country)?.label ?? ''
      }
      const destId = idOf(data.destination) ?? idOf(before?.destination)
      if (uni?.country && destId && uni.country !== destId && !needsMatch.length) {
        errors.push(
          `${uni.label} is in ${refs.destinations.byId.get(uni.country)?.label ?? 'another country'}, not ${refs.destinations.byId.get(destId)?.label ?? 'this destination'}. Fix the destination, or leave it empty to use the university’s country.`,
        )
      }
    }

    /* Required fields of a new record */
    if (!updating) {
      for (const col of spec.columns) {
        if (!col.required || getPath(data, col.key) !== undefined) continue
        if (col.kind === 'relation' && needsMatch.some((m) => m.startsWith(`${col.label} `))) continue
        errors.push(present.has(col.key) ? `${col.label} is empty.` : `The file has no “${col.key}” column (${col.label}), which is needed for new ${name.many}.`)
      }
    } else if (before) {
      // Keep the rest of a group (e.g. other entry requirements) when only part of it is in the file.
      for (const [k, v] of Object.entries(data)) {
        const old = before[k]
        if (v && typeof v === 'object' && !Array.isArray(v) && old && typeof old === 'object' && !Array.isArray(old)) {
          const { id: _id, ...rest } = old as Record<string, unknown>
          data[k] = { ...rest, ...(v as Record<string, unknown>) }
        }
      }
    }

    const title = String(data[spec.titleKey] ?? before?.[spec.titleKey] ?? '') || '(no name)'

    /* Duplicates */
    if (!updating && !errors.length && !needsMatch.length) {
      const k = dupKey(data)
      const other = known.get(k)
      if (other) warnings.push(`A ${name.one} like this already exists (ID ${other}); this adds a second one. Put ${other} in the id column to update it instead.`)
      const earlier = inFile.get(k)
      if (earlier) warnings.push(`Same as row ${earlier} of this file.`)
      else inFile.set(k, rowNo)
    }

    const summary = spec.summary
      .map((k) => {
        const col = spec.columns.find((c) => c.key === k)!
        return shown[k] ? `${col.label}: ${shown[k]}` : ''
      })
      .filter(Boolean)

    const ok = !errors.length && !needsMatch.length
    rows.push({
      row: rowNo,
      action: updating ? 'update' : 'create',
      ...(id ? { id } : {}),
      title,
      summary,
      errors,
      warnings,
      needsMatch,
    })
    prepared.push({ row: rowNo, id, title, data, ok })
  })

  const relations: RelationIssues[] = spec.columns
    .filter((c) => c.kind === 'relation' && unmatched.get(c.key)?.size)
    .map((c) => ({
      field: c.key,
      label: c.label,
      relationTo: c.relationTo!,
      options: toOptions(indexOf(c)),
      unmatched: [...unmatched.get(c.key)!.values()],
    }))

  const ready = rows.filter((r) => !r.errors.length && !r.needsMatch.length).length
  return {
    preview: {
      collection: slug,
      total: rows.length,
      columns: [...(idAt >= 0 ? ['id'] : []), ...[...colAt.values()].map((c) => c.key)],
      ignoredColumns,
      rows,
      relations,
      counts: {
        create: rows.filter((r) => r.action === 'create').length,
        update: rows.filter((r) => r.action === 'update').length,
        ready,
        blocked: rows.length - ready,
      },
      fileErrors: [],
    },
    prepared,
  }
}

/* ------------------------------------- import ------------------------------------- */

function errorMessage(err: unknown): string {
  const e = err as {
    status?: number
    message?: string
    data?: { errors?: { message?: string; label?: string; path?: string }[] }
  }
  if (e?.status === 403) return 'You don’t have permission to do this.'
  const fieldErrors = e?.data?.errors
  if (fieldErrors?.length) return fieldErrors.map((f) => `${f.label || f.path}: ${f.message}`).join(' · ')
  return e?.message || 'Could not be saved.'
}

/** Saves every row without problems; rows with problems are skipped. */
export async function runImport(
  req: PayloadRequest,
  slug: BulkCollection,
  csvText: string,
  map: RelationMap,
  perms: { create: boolean; update: boolean },
): Promise<ImportResult & { fileErrors?: string[] }> {
  const { preview, prepared } = await analyze(req, slug, csvText, map, perms)
  const result: ImportResult = { created: 0, updated: 0, skipped: 0, failed: [] }
  if (preview.fileErrors.length) return { ...result, fileErrors: preview.fileErrors }

  const user = req.user
  for (const p of prepared) {
    if (!p.ok) {
      result.skipped++
      continue
    }
    try {
      // Pages are refreshed once at the end, not after every row.
      const common = { user, overrideAccess: false, depth: 0, context: { disableRevalidate: true } } as const
      if (p.id) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await req.payload.update({ collection: slug, id: p.id, data: p.data as any, ...common })
        result.updated++
      } else {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await req.payload.create({ collection: slug, data: p.data as any, ...common })
        result.created++
      }
    } catch (err) {
      result.failed.push({ row: p.row, title: p.title, error: errorMessage(err) })
    }
  }

  if (result.created || result.updated) {
    try {
      revalidatePath('/')
      revalidatePath('/destinations')
      revalidatePath('/destinations/[slug]', 'page')
      revalidatePath('/universities/[slug]', 'page')
      revalidatePath('/programs/[slug]', 'page')
      revalidatePath('/course-match')
    } catch (err) {
      req.payload.logger.warn({ err, msg: 'Bulk import: could not refresh pages' })
    }
  }
  return result
}
