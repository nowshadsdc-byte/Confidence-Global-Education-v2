/** Shapes shared by the bulk import endpoints and the admin / dashboard UIs. */

export const BULK_COLLECTIONS = ['destinations', 'universities', 'programs'] as const
export type BulkCollection = (typeof BULK_COLLECTIONS)[number]

export const isBulkCollection = (v: unknown): v is BulkCollection =>
  typeof v === 'string' && (BULK_COLLECTIONS as readonly string[]).includes(v)

/** Chosen records for relation values that did not match: field → typed value → record ID. */
export type RelationMap = Record<string, Record<string, number>>

export type BulkOption = { id: number; label: string; hint?: string }

export type UnmatchedValue = {
  /** The value as typed in the file. */
  raw: string
  /** Rows (spreadsheet row numbers) that use it. */
  rows: number[]
  /** Closest records, best first. */
  suggestions: number[]
  /** Set when the user already chose a record for it. */
  chosen?: number
  /** Several records have this name. */
  ambiguous?: boolean
}

export type RelationIssues = {
  field: string
  label: string
  /** Collection the field points to. */
  relationTo: string
  options: BulkOption[]
  unmatched: UnmatchedValue[]
}

export type PreviewRow = {
  /** Spreadsheet row number (the header is row 1). */
  row: number
  action: 'create' | 'update'
  id?: number
  title: string
  /** Short facts shown in the preview, e.g. "Country: Canada". */
  summary: string[]
  /** Problems that stop the row from being imported. */
  errors: string[]
  /** Things to check; the row is still imported. */
  warnings: string[]
  /** Values that still need to be matched to a record. */
  needsMatch: string[]
}

export type Preview = {
  collection: BulkCollection
  total: number
  /** Recognised columns (by their CSV header). */
  columns: string[]
  /** Headers the import does not know; they are ignored. */
  ignoredColumns: string[]
  rows: PreviewRow[]
  relations: RelationIssues[]
  counts: { create: number; update: number; ready: number; blocked: number }
  /** Problems with the whole file. */
  fileErrors: string[]
}

export type ImportResult = {
  created: number
  updated: number
  skipped: number
  failed: { row: number; title: string; error: string }[]
}
