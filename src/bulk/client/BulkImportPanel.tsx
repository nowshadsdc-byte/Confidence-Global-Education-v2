'use client'

import { CheckCircle2, Download, FileSpreadsheet, FileText, RefreshCw, Upload, Wand2 } from 'lucide-react'
import React, { useMemo, useState } from 'react'

import type { PreviewRow, RelationIssues, UnmatchedValue } from '../types'
import type { BulkImportState } from './useBulkImport'
import './bulk.css'

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

const rowList = (rows: number[]) =>
  rows.length > 6 ? `${rows.slice(0, 6).join(', ')} … (+${rows.length - 6})` : rows.join(', ')

/** Download links for the CSV with data and the blank template. */
export function BulkDownloads({ state, small }: { state: BulkImportState; small?: boolean }) {
  const cls = `bulk__btn bulk__btn--ghost${small ? ' bulk__btn--small' : ''}`
  return (
    <>
      <a className={cls} href={state.exportUrl} download>
        <Download /> Download CSV (with data)
      </a>
      <a className={cls} href={state.templateUrl} download>
        <FileText /> Blank template
      </a>
    </>
  )
}

/**
 * The whole bulk import flow: choose a file, check the preview, match values
 * that were not found, import, see the result. Used inside the admin pop-up
 * and the dashboard dialog (`theme`).
 */
export function BulkImportPanel({
  state,
  theme,
  onClose,
}: {
  state: BulkImportState
  theme: 'payload' | 'app'
  onClose: () => void
}) {
  return (
    <div className={`bulk bulk--${theme}`}>
      {state.error && <div className="bulk__note bulk__note--err" role="alert">{state.error}</div>}
      {state.step === 'upload' && <UploadStep state={state} />}
      {state.step === 'preview' && state.preview && <PreviewStep state={state} onClose={onClose} />}
      {state.step === 'done' && state.result && <DoneStep state={state} onClose={onClose} />}
    </div>
  )
}

function UploadStep({ state }: { state: BulkImportState }) {
  const [over, setOver] = useState(false)
  const canImport = state.info ? state.info.perms.create || state.info.perms.update : true
  const many = state.info?.names.many ?? 'records'

  return (
    <>
      <ol className="bulk__steps">
        <li>Download the CSV with the current {many}, or the blank template.</li>
        <li>
          Edit it in Excel or Google Sheets. Keep the <code>id</code> to update a record; leave it empty to add a new
          one. Save as <b>CSV UTF-8</b>.
        </li>
        <li>Upload it, check the preview and match any names that were not found, then import.</li>
      </ol>
      <div className="bulk__row">
        <BulkDownloads state={state} />
      </div>

      {canImport ? (
        <label
          className="bulk__drop"
          data-over={over}
          onDragOver={(e) => {
            e.preventDefault()
            setOver(true)
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault()
            setOver(false)
            void state.chooseFile(e.dataTransfer.files?.[0])
          }}
        >
          {state.loading ? <span className="bulk__spin" /> : <Upload />}
          <b>{state.loading ? 'Reading the file…' : 'Drop the CSV file here or click to choose'}</b>
          <span className="bulk__muted">
            .csv, up to {state.info?.maxRows.toLocaleString() ?? '5,000'} rows
          </span>
          <input
            type="file"
            accept=".csv,text/csv,.tsv,.txt"
            onChange={(e) => {
              void state.chooseFile(e.target.files?.[0])
              e.target.value = ''
            }}
          />
        </label>
      ) : (
        <div className="bulk__note">You can download {many}, but you don’t have permission to import them.</div>
      )}

      {state.info && (
        <details>
          <summary>Columns of the file</summary>
          <div className="bulk__box" style={{ marginTop: 8 }}>
            <div className="bulk__scroll">
              <table>
                <thead>
                  <tr>
                    <th>Column</th>
                    <th>Meaning</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {state.info.columns.map((c) => (
                    <tr key={c.key}>
                      <td>
                        <code>{c.key}</code>
                      </td>
                      <td>
                        {c.label}
                        {c.required && <span className="bulk__tag bulk__tag--warn" style={{ marginLeft: 6 }}>required</span>}
                      </td>
                      <td className="bulk__muted">{c.hint}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <p className="bulk__muted" style={{ marginTop: 6 }}>
            Headers may also be the names in the “Meaning” column. Unknown columns are ignored. On update, an empty
            cell clears that field; a missing column leaves it unchanged. Pictures are not part of the file.
          </p>
        </details>
      )}
    </>
  )
}

type Filter = 'all' | 'ready' | 'problems'
const PAGE = 100

function PreviewStep({ state, onClose }: { state: BulkImportState; onClose: () => void }) {
  const p = state.preview!
  const [filter, setFilter] = useState<Filter>(p.counts.blocked ? 'problems' : 'all')
  const [limit, setLimit] = useState(PAGE)
  const needsChoice = p.relations.reduce((n, r) => n + r.unmatched.filter((u) => u.chosen === undefined).length, 0)
  const hasSuggestions = p.relations.some((r) => r.unmatched.some((u) => u.chosen === undefined && u.suggestions.length))

  const rows = useMemo(
    () =>
      p.rows.filter((r) => {
        const blocked = r.errors.length > 0 || r.needsMatch.length > 0
        return filter === 'all' || (filter === 'ready' ? !blocked : blocked)
      }),
    [p.rows, filter],
  )

  return (
    <>
      <div className="bulk__row">
        <FileSpreadsheet style={{ width: 18, height: 18 }} />
        <b>{state.fileName}</b>
        <span className="bulk__muted">· {plural(p.total, 'row', 'rows')}</span>
        {state.loading && <span className="bulk__spin" aria-label="Checking" />}
        <span className="grow" />
        <button type="button" className="bulk__btn bulk__btn--ghost bulk__btn--small" onClick={state.reset}>
          <RefreshCw /> Choose another file
        </button>
      </div>

      {p.fileErrors.map((e) => (
        <div key={e} className="bulk__note bulk__note--err">{e}</div>
      ))}
      {p.ignoredColumns.length > 0 && (
        <div className="bulk__note">
          Ignored columns (not known): {p.ignoredColumns.map((c) => `“${c}”`).join(', ')}
        </div>
      )}

      {p.total > 0 && (
        <div className="bulk__stats">
          <div className="bulk__stat"><b>{p.counts.create}</b><span>New</span></div>
          <div className="bulk__stat"><b>{p.counts.update}</b><span>Updates</span></div>
          <div className="bulk__stat bulk__stat--ok"><b>{p.counts.ready}</b><span>Ready to import</span></div>
          <div className={`bulk__stat${p.counts.blocked ? ' bulk__stat--err' : ''}`}><b>{p.counts.blocked}</b><span>Need attention</span></div>
        </div>
      )}

      {p.relations.length > 0 && (
        <div className="bulk__box bulk__box--match">
          <header>
            <h3>Match values that were not found</h3>
            <span className="bulk__muted">
              {needsChoice
                ? `${plural(needsChoice, 'value needs', 'values need')} a record. One choice fixes every row with that value.`
                : 'All values are matched.'}
            </span>
            <span className="grow" />
            {hasSuggestions && (
              <button type="button" className="bulk__btn bulk__btn--ghost bulk__btn--small" onClick={state.acceptSuggestions} disabled={state.loading}>
                <Wand2 /> Use best suggestions
              </button>
            )}
          </header>
          <div className="bulk__scroll">
            {p.relations.map((rel) => (
              <MatchTable key={rel.field} rel={rel} state={state} />
            ))}
          </div>
        </div>
      )}

      {p.total > 0 && (
        <div className="bulk__box">
          <header>
            <h3>Rows</h3>
            <span className="grow" />
            <div className="bulk__tabs" role="group" aria-label="Show rows">
              {(
                [
                  ['all', 'All', p.total],
                  ['ready', 'Ready', p.counts.ready],
                  ['problems', 'Need attention', p.counts.blocked],
                ] as [Filter, string, number][]
              ).map(([v, label, n]) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={filter === v}
                  onClick={() => {
                    setFilter(v)
                    setLimit(PAGE)
                  }}
                >
                  {label} {n}
                </button>
              ))}
            </div>
          </header>
          <div className="bulk__scroll">
            <table>
              <thead>
                <tr>
                  <th>Row</th>
                  <th>Action</th>
                  <th>Record</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, limit).map((r) => (
                  <RowLine key={r.row} r={r} />
                ))}
                {!rows.length && (
                  <tr>
                    <td colSpan={4} className="bulk__muted">Nothing here.</td>
                  </tr>
                )}
              </tbody>
            </table>
            {rows.length > limit && (
              <div style={{ padding: 8, textAlign: 'center' }}>
                <button type="button" className="bulk__btn bulk__btn--ghost bulk__btn--small" onClick={() => setLimit((n) => n + PAGE)}>
                  Show more ({rows.length - limit} left)
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="bulk__footer">
        {p.counts.blocked > 0 && p.counts.ready > 0 && (
          <span className="bulk__muted grow">
            {plural(p.counts.blocked, 'row', 'rows')} with problems will be skipped.
          </span>
        )}
        <button type="button" className="bulk__btn bulk__btn--ghost" onClick={onClose} disabled={state.importing}>
          Cancel
        </button>
        <button
          type="button"
          className="bulk__btn"
          disabled={!p.counts.ready || state.loading || state.importing}
          onClick={() => void state.runImport()}
        >
          {state.importing ? <span className="bulk__spin" /> : <Upload />}
          {state.importing ? 'Importing…' : `Import ${plural(p.counts.ready, 'row', 'rows')}`}
        </button>
      </div>
    </>
  )
}

function MatchTable({ rel, state }: { rel: RelationIssues; state: BulkImportState }) {
  const byId = useMemo(() => new Map(rel.options.map((o) => [o.id, o])), [rel.options])
  const name = (id: number) => {
    const o = byId.get(id)
    return o ? (o.hint ? `${o.label} — ${o.hint}` : o.label) : `#${id}`
  }
  return (
    <table>
      <thead>
        <tr>
          <th style={{ width: '30%' }}>{rel.label} in the file</th>
          <th>Rows</th>
          <th style={{ width: '45%' }}>Use this {rel.relationTo === 'universities' ? 'university' : 'destination'}</th>
        </tr>
      </thead>
      <tbody>
        {rel.unmatched.map((u: UnmatchedValue) => (
          <tr key={u.raw}>
            <td>
              <span className="bulk__title">“{u.raw}”</span>
              <div className="bulk__muted">
                {u.ambiguous ? 'Several records have this name.' : 'Not found.'}
              </div>
            </td>
            <td className="num">{rowList(u.rows)}</td>
            <td>
              <select
                value={u.chosen ?? ''}
                data-empty={u.chosen === undefined}
                disabled={state.importing}
                onChange={(e) => state.setMatch(rel.field, u.raw, e.target.value ? Number(e.target.value) : null)}
                aria-label={`${rel.label} for “${u.raw}”`}
              >
                <option value="">— Choose (rows are skipped until chosen) —</option>
                {u.suggestions.length > 0 && (
                  <optgroup label="Suggested">
                    {u.suggestions.map((id) => (
                      <option key={`s${id}`} value={id}>
                        {name(id)}
                      </option>
                    ))}
                  </optgroup>
                )}
                <optgroup label={`All (${rel.options.length})`}>
                  {rel.options.map((o) => (
                    <option key={o.id} value={o.id}>
                      {name(o.id)}
                    </option>
                  ))}
                </optgroup>
              </select>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function RowLine({ r }: { r: PreviewRow }) {
  const blocked = r.errors.length > 0 || r.needsMatch.length > 0
  return (
    <tr>
      <td className="num">{r.row}</td>
      <td>
        {r.action === 'create' ? (
          <span className="bulk__tag bulk__tag--new">New</span>
        ) : (
          <span className="bulk__tag bulk__tag--upd">Update #{r.id}</span>
        )}
      </td>
      <td>
        <div className="bulk__title">{r.title}</div>
        {r.summary.length > 0 && <div className="bulk__muted">{r.summary.join(' · ')}</div>}
      </td>
      <td>
        {blocked ? (
          <span className="bulk__tag bulk__tag--err">{r.errors.length ? 'Error' : 'Needs match'}</span>
        ) : r.warnings.length ? (
          <span className="bulk__tag bulk__tag--warn">Check</span>
        ) : (
          <span className="bulk__tag bulk__tag--ok">Ready</span>
        )}
        {(r.errors.length > 0 || r.needsMatch.length > 0 || r.warnings.length > 0) && (
          <ul className="bulk__msgs">
            {r.errors.map((e) => (
              <li key={e} className="err">{e}</li>
            ))}
            {r.needsMatch.map((m) => (
              <li key={m} className="warn">Choose a record for {m} above.</li>
            ))}
            {r.warnings.map((w) => (
              <li key={w} className="warn">{w}</li>
            ))}
          </ul>
        )}
      </td>
    </tr>
  )
}

function DoneStep({ state, onClose }: { state: BulkImportState; onClose: () => void }) {
  const r = state.result!
  const saved = r.created + r.updated
  return (
    <>
      <div className={`bulk__note ${r.failed.length ? 'bulk__note--warn' : 'bulk__note--ok'}`}>
        <div className="bulk__row">
          <CheckCircle2 style={{ width: 18, height: 18 }} />
          <b>
            {saved
              ? `Import finished: ${plural(r.created, 'record', 'records')} added, ${plural(r.updated, 'record', 'records')} updated.`
              : 'Nothing was imported.'}
          </b>
        </div>
        {(r.skipped > 0 || r.failed.length > 0) && (
          <p style={{ marginTop: 4 }}>
            {r.skipped > 0 && `${plural(r.skipped, 'row was', 'rows were')} skipped because of problems. `}
            {r.failed.length > 0 && `${plural(r.failed.length, 'row', 'rows')} could not be saved (below).`}
          </p>
        )}
      </div>
      {r.failed.length > 0 && (
        <div className="bulk__box">
          <div className="bulk__scroll">
            <table>
              <thead>
                <tr>
                  <th>Row</th>
                  <th>Record</th>
                  <th>Problem</th>
                </tr>
              </thead>
              <tbody>
                {r.failed.map((f) => (
                  <tr key={f.row}>
                    <td className="num">{f.row}</td>
                    <td className="bulk__title">{f.title}</td>
                    <td style={{ color: 'var(--bk-danger)' }}>{f.error}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <div className="bulk__footer">
        <button type="button" className="bulk__btn bulk__btn--ghost" onClick={state.reset}>
          <Upload /> Import another file
        </button>
        <button type="button" className="bulk__btn" onClick={onClose}>
          Done
        </button>
      </div>
    </>
  )
}
