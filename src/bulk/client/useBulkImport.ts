'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import type { BulkCollection, ImportResult, Preview, RelationMap } from '../types'

export type ColumnHelp = { key: string; label: string; required: boolean; hint?: string }
export type BulkInfo = {
  columns: ColumnHelp[]
  perms: { read: boolean; create: boolean; update: boolean }
  maxRows: number
  names: { one: string; many: string }
}

export type BulkStep = 'upload' | 'preview' | 'done'

async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })
  const json = await res.json().catch(() => null)
  if (!res.ok) throw new Error(json?.error || json?.errors?.[0]?.message || `Request failed (${res.status}).`)
  return json as T
}

/** Reads a CSV file; files saved by Excel as "CSV" (not UTF-8) are read as Windows-1252. */
async function readText(file: File): Promise<string> {
  const buf = await file.arrayBuffer()
  const utf8 = new TextDecoder('utf-8').decode(buf)
  return utf8.includes('�') ? new TextDecoder('windows-1252').decode(buf) : utf8
}

/**
 * State of the bulk CSV import (upload → preview and match → result), shared by
 * the admin panel and the staff dashboard. `apiBase` is the REST API root, e.g. `/api`.
 */
export function useBulkImport(slug: BulkCollection, apiBase = '/api', active = true) {
  const base = `${apiBase.replace(/\/$/, '')}/${slug}/bulk`
  const [info, setInfo] = useState<BulkInfo | null>(null)
  const [step, setStep] = useState<BulkStep>('upload')
  const [fileName, setFileName] = useState('')
  const [csv, setCsv] = useState('')
  const [map, setMap] = useState<RelationMap>({})
  const [preview, setPreview] = useState<Preview | null>(null)
  const [result, setResult] = useState<ImportResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [importing, setImporting] = useState(false)
  const [error, setError] = useState('')
  const seq = useRef(0)

  useEffect(() => {
    if (!active || info) return
    call<BulkInfo>(`${base}/info`)
      .then(setInfo)
      .catch((e: Error) => setError(e.message))
  }, [active, base, info])

  const runPreview = useCallback(
    async (text: string, nextMap: RelationMap) => {
      const n = ++seq.current
      setLoading(true)
      setError('')
      try {
        const p = await call<Preview>(`${base}/preview`, {
          method: 'POST',
          body: JSON.stringify({ csv: text, map: nextMap }),
        })
        if (n !== seq.current) return
        setPreview(p)
        setStep('preview')
      } catch (e) {
        if (n === seq.current) setError((e as Error).message)
      } finally {
        if (n === seq.current) setLoading(false)
      }
    },
    [base],
  )

  const chooseFile = useCallback(
    async (file: File | null | undefined) => {
      if (!file) return
      if (!/\.(csv|txt|tsv)$/i.test(file.name) && !/csv|text/.test(file.type)) {
        setError(`“${file.name}” is not a CSV file. In Excel use File → Save As → CSV UTF-8.`)
        return
      }
      const text = await readText(file)
      setFileName(file.name)
      setCsv(text)
      setMap({})
      setResult(null)
      await runPreview(text, {})
    },
    [runPreview],
  )

  /** Chooses the record for a value that did not match (null clears the choice). */
  const setMatch = useCallback(
    (field: string, raw: string, id: number | null) => {
      const next: RelationMap = { ...map, [field]: { ...map[field] } }
      if (id === null) delete next[field][raw]
      else next[field][raw] = id
      setMap(next)
      void runPreview(csv, next)
    },
    [csv, map, runPreview],
  )

  /** Uses the best suggestion for every value that has none chosen yet. */
  const acceptSuggestions = useCallback(() => {
    if (!preview) return
    const next: RelationMap = { ...map }
    for (const rel of preview.relations) {
      next[rel.field] = { ...next[rel.field] }
      for (const u of rel.unmatched) {
        if (u.chosen === undefined && u.suggestions[0] !== undefined) next[rel.field][u.raw] = u.suggestions[0]
      }
    }
    setMap(next)
    void runPreview(csv, next)
  }, [csv, map, preview, runPreview])

  const runImport = useCallback(async () => {
    setImporting(true)
    setError('')
    try {
      const r = await call<ImportResult>(`${base}/import`, {
        method: 'POST',
        body: JSON.stringify({ csv, map }),
      })
      setResult(r)
      setStep('done')
      return r
    } catch (e) {
      setError((e as Error).message)
      return null
    } finally {
      setImporting(false)
    }
  }, [base, csv, map])

  const reset = useCallback(() => {
    seq.current++
    setStep('upload')
    setFileName('')
    setCsv('')
    setMap({})
    setPreview(null)
    setResult(null)
    setError('')
    setLoading(false)
  }, [])

  return {
    info,
    step,
    fileName,
    preview,
    result,
    loading,
    importing,
    error,
    exportUrl: `${base}/export`,
    templateUrl: `${base}/export?template`,
    chooseFile,
    setMatch,
    acceptSuggestions,
    runImport,
    reset,
  }
}

export type BulkImportState = ReturnType<typeof useBulkImport>
