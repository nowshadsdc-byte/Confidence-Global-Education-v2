import type { Endpoint, PayloadRequest } from 'payload'

import { getUserPermissions } from '../rbac/getUserPermissions'
import { analyze, describeColumns, exportCsv, MAX_ROWS, NAMES, runImport } from './engine'
import type { BulkCollection, RelationMap } from './types'

const MAX_BYTES = 10 * 1024 * 1024

const fail = (status: number, error: string) => Response.json({ error }, { status })

async function permsOf(req: PayloadRequest, slug: BulkCollection) {
  const perms = await getUserPermissions(req)
  return {
    read: perms.can(`${slug}.read`),
    create: perms.can(`${slug}.create`),
    update: perms.can(`${slug}.update`),
  }
}

async function readBody(req: PayloadRequest): Promise<{ csv: string; map: RelationMap } | string> {
  let body: unknown
  try {
    body = await req.json?.()
  } catch {
    return 'The request could not be read.'
  }
  const { csv, map } = (body || {}) as { csv?: unknown; map?: unknown }
  if (typeof csv !== 'string' || !csv.trim()) return 'Please choose a CSV file.'
  if (csv.length > MAX_BYTES) return 'The file is larger than 10 MB.'
  const clean: RelationMap = {}
  if (map && typeof map === 'object') {
    for (const [field, values] of Object.entries(map as Record<string, unknown>)) {
      if (!values || typeof values !== 'object') continue
      clean[field] = {}
      for (const [raw, id] of Object.entries(values as Record<string, unknown>)) {
        if (Number.isInteger(id)) clean[field][raw] = id as number
      }
    }
  }
  return { csv, map: clean }
}

/**
 * Bulk CSV endpoints of a collection, used by the admin panel and the staff dashboard:
 *
 *   GET  /api/<slug>/bulk/info               columns and what the user may do
 *   GET  /api/<slug>/bulk/export[?template]  CSV with every record (or only the header)
 *   POST /api/<slug>/bulk/preview  {csv,map}  what an import would do
 *   POST /api/<slug>/bulk/import   {csv,map}  saves the rows without problems
 *
 * RBAC permissions apply: `<slug>.read` to export, `<slug>.create` / `.update` to import.
 */
export const bulkEndpoints = (slug: BulkCollection): Endpoint[] => [
  {
    path: '/bulk/info',
    method: 'get',
    handler: async (req) => {
      if (!req.user) return fail(401, 'Please sign in.')
      const perms = await permsOf(req, slug)
      if (!perms.read) return fail(403, 'You don’t have permission to see these records.')
      return Response.json({ columns: describeColumns(slug), perms, maxRows: MAX_ROWS, names: NAMES[slug] })
    },
  },
  {
    path: '/bulk/export',
    method: 'get',
    handler: async (req) => {
      if (!req.user) return fail(401, 'Please sign in.')
      if (!(await permsOf(req, slug)).read) return fail(403, 'You don’t have permission to export these records.')
      const template = new URL(req.url || '', 'http://x').searchParams.has('template')
      const csv = await exportCsv(req.payload, slug, template)
      const date = new Date().toISOString().slice(0, 10)
      const file = template ? `${slug}-template.csv` : `${slug}-${date}.csv`
      return new Response(csv, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="${file}"`,
          'Cache-Control': 'no-store',
        },
      })
    },
  },
  {
    path: '/bulk/preview',
    method: 'post',
    handler: async (req) => {
      if (!req.user) return fail(401, 'Please sign in.')
      const perms = await permsOf(req, slug)
      if (!perms.create && !perms.update) return fail(403, `You don’t have permission to import ${NAMES[slug].many}.`)
      const body = await readBody(req)
      if (typeof body === 'string') return fail(400, body)
      const { preview } = await analyze(req, slug, body.csv, body.map, perms)
      return Response.json(preview)
    },
  },
  {
    path: '/bulk/import',
    method: 'post',
    handler: async (req) => {
      if (!req.user) return fail(401, 'Please sign in.')
      const perms = await permsOf(req, slug)
      if (!perms.create && !perms.update) return fail(403, `You don’t have permission to import ${NAMES[slug].many}.`)
      const body = await readBody(req)
      if (typeof body === 'string') return fail(400, body)
      try {
        const result = await runImport(req, slug, body.csv, body.map, perms)
        if (result.fileErrors?.length) return fail(400, result.fileErrors.join(' '))
        return Response.json(result)
      } catch (err) {
        req.payload.logger.error({ err, msg: `Bulk import of ${slug} failed` })
        return fail(500, 'The import stopped because of an error. Rows saved so far are kept.')
      }
    },
  },
]
