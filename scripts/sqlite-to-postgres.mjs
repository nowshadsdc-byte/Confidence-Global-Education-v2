/**
 * Copies every row from the old SQLite database into PostgreSQL.
 *
 *   node scripts/sqlite-to-postgres.mjs [sqlite-file] [--replace]
 *
 * - The Postgres schema must exist first: `npm run payload migrate`.
 * - DATABASE_URL (from .env) must be the postgres:// URL to copy into.
 * - sqlite-file defaults to ./cge-payload-websitev2.db
 * - Refuses to touch a Postgres database that already has content, unless --replace is
 *   given, which empties every table (except payload_migrations) first.
 *
 * Both Payload adapters use the same table and column names, so rows copy across
 * one to one; only the value types differ (0/1 → boolean, JSON text → jsonb …).
 */
import { createClient } from '@libsql/client'
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import pg from 'pg'

// Minimal .env reader so the script has no extra dependencies.
if (fs.existsSync('.env')) {
  for (const line of fs.readFileSync('.env', 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2')
  }
}

const args = process.argv.slice(2)
const replace = args.includes('--replace')
const sqliteFile = path.resolve(args.find((a) => !a.startsWith('--')) || 'cge-payload-websitev2.db')
const pgUrl = process.env.DATABASE_URL || ''

if (!/^postgres(ql)?:\/\//.test(pgUrl)) {
  console.error('DATABASE_URL must be a postgres:// URL (got something else).')
  process.exit(1)
}
if (!fs.existsSync(sqliteFile)) {
  console.error(`SQLite file not found: ${sqliteFile}`)
  process.exit(1)
}

const SKIP = new Set(['payload_migrations'])
const q = (name) => `"${name.replace(/"/g, '""')}"`

const lite = createClient({ url: `file:${sqliteFile}` })
const db = new pg.Client({ connectionString: pgUrl })
await db.connect()

// Target schema: table → column → type
const { rows: colRows } = await db.query(
  `select table_name, column_name, data_type, udt_name, column_default
     from information_schema.columns where table_schema = 'public'
    order by table_name, ordinal_position`,
)
const pgTables = new Map()
for (const r of colRows) {
  if (!pgTables.has(r.table_name)) pgTables.set(r.table_name, [])
  pgTables.get(r.table_name).push(r)
}
if (!pgTables.has('payload_migrations')) {
  console.error('Postgres has no Payload schema yet. Run `npm run payload migrate` first.')
  process.exit(1)
}

const liteTables = new Set(
  (await lite.execute(`select name from sqlite_master where type = 'table' and name not like 'sqlite_%'`)).rows.map(
    (r) => r.name,
  ),
)

const tables = [...pgTables.keys()].filter((t) => !SKIP.has(t))
const missingInLite = tables.filter((t) => !liteTables.has(t))
const missingInPg = [...liteTables].filter((t) => !pgTables.has(t) && !SKIP.has(t) && !t.startsWith('__drizzle'))

// Refuse to overwrite real data by accident.
if (!replace) {
  for (const t of tables) {
    const { rows } = await db.query(`select 1 from ${q(t)} limit 1`)
    if (rows.length) {
      console.error(`Postgres table "${t}" already has rows. Re-run with --replace to overwrite everything.`)
      process.exit(1)
    }
  }
}

const convert = (value, col) => {
  if (value === null || value === undefined) return null
  if (typeof value === 'bigint') value = Number(value)
  switch (col.data_type) {
    case 'boolean':
      return value === true || value === 1 || value === '1' || value === 'true'
    case 'jsonb':
    case 'json':
      // SQLite keeps JSON as text; pg wants text too (a JS object would be re-encoded).
      return typeof value === 'string' ? value : JSON.stringify(value)
    case 'timestamp with time zone':
    case 'timestamp without time zone':
      return typeof value === 'number' ? new Date(value).toISOString() : value
    default:
      if (value instanceof ArrayBuffer) return Buffer.from(value)
      return value
  }
}

const report = []
await db.query('begin')
try {
  // Insert in any order: foreign keys and triggers are paused for this transaction.
  await db.query('set local session_replication_role = replica')
  if (replace) await db.query(`truncate ${tables.map(q).join(', ')} restart identity cascade`)

  for (const table of tables) {
    if (!liteTables.has(table)) continue
    const pgCols = pgTables.get(table)
    const liteCols = new Set(
      (await lite.execute(`pragma table_info(${q(table)})`)).rows.map((r) => r.name),
    )
    const cols = pgCols.filter((c) => liteCols.has(c.column_name))
    const dropped = [...liteCols].filter((c) => !pgCols.some((p) => p.column_name === c))
    if (dropped.length) console.warn(`  ! ${table}: SQLite columns not in Postgres, skipped: ${dropped.join(', ')}`)

    const { rows } = await lite.execute(`select ${cols.map((c) => q(c.column_name)).join(', ')} from ${q(table)}`)
    if (!rows.length) {
      report.push([table, 0])
      continue
    }

    const perBatch = Math.max(1, Math.floor(60000 / cols.length))
    for (let i = 0; i < rows.length; i += perBatch) {
      const chunk = rows.slice(i, i + perBatch)
      const params = []
      const tuples = chunk.map((row) => {
        const ph = cols.map((c) => {
          params.push(convert(row[c.column_name], c))
          return `$${params.length}`
        })
        return `(${ph.join(', ')})`
      })
      await db.query(
        `insert into ${q(table)} (${cols.map((c) => q(c.column_name)).join(', ')}) values ${tuples.join(', ')}`,
        params,
      )
    }
    report.push([table, rows.length])
  }

  // serial ids: continue after the highest copied id.
  for (const [table, cols] of pgTables) {
    for (const c of cols) {
      const seq = c.column_default?.match(/nextval\('([^']+)'/)?.[1]
      if (!seq) continue
      await db.query(
        `select setval($1, coalesce((select max(${q(c.column_name)}) from ${q(table)}), 0) + 1, false)`,
        [seq],
      )
    }
  }

  await db.query('commit')
} catch (err) {
  await db.query('rollback')
  console.error('\nCopy failed, nothing was written:', err.message)
  process.exit(1)
}

// Verify: row counts must match on both sides.
let mismatches = 0
for (const [table, n] of report) {
  const { rows } = await db.query(`select count(*)::int as n from ${q(table)}`)
  if (rows[0].n !== n) {
    mismatches++
    console.error(`  ✗ ${table}: SQLite ${n} rows, Postgres ${rows[0].n}`)
  }
}

const copied = report.filter(([, n]) => n > 0)
console.log(`\nCopied ${copied.reduce((s, [, n]) => s + n, 0)} rows across ${copied.length} tables from ${path.basename(sqliteFile)}.`)
for (const [t, n] of copied) console.log(`  ${t.padEnd(48)} ${n}`)
if (missingInLite.length) console.log(`\nNew in Postgres (empty, not in SQLite): ${missingInLite.join(', ')}`)
if (missingInPg.length) console.warn(`\n! SQLite tables with no Postgres table (NOT copied): ${missingInPg.join(', ')}`)
console.log(mismatches ? `\n${mismatches} table(s) do not match.` : '\nAll row counts match.')

await db.end()
lite.close()
process.exit(mismatches ? 1 : 0)
