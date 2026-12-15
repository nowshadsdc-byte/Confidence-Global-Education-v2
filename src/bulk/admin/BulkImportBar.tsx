'use client'

import { useConfig } from '@payloadcms/ui'
import { Upload, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import React, { useEffect, useState } from 'react'

import { BulkDownloads, BulkImportPanel } from '../client/BulkImportPanel'
import { useBulkImport } from '../client/useBulkImport'
import type { BulkCollection } from '../types'
import '../client/bulk.css'

const TITLES: Record<BulkCollection, string> = {
  destinations: 'Destinations',
  universities: 'Universities',
  programs: 'Programs',
}

/** Bulk CSV export / import above the list of a collection in the admin panel. */
export function BulkImportBar({ slug }: { slug: BulkCollection }) {
  const {
    config: { serverURL, routes },
  } = useConfig()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const state = useBulkImport(slug, `${serverURL || ''}${routes.api}`)
  const canImport = state.info ? state.info.perms.create || state.info.perms.update : false

  const close = () => {
    if (state.importing) return
    const imported = state.step === 'done'
    setOpen(false)
    state.reset()
    if (imported) router.refresh()
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (state.info && !state.info.perms.read) return null

  return (
    <div className="bulk bulk--payload" style={{ display: 'block' }}>
      <div className="bulk-bar">
        <span className="bulk-bar__label">Bulk CSV:</span>
        <BulkDownloads state={state} small />
        {canImport && (
          <button type="button" className="bulk__btn bulk__btn--small" onClick={() => setOpen(true)}>
            <Upload /> Bulk upload
          </button>
        )}
      </div>

      {open && (
        <div
          className="bulk-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bulk-title"
          onMouseDown={(e) => e.target === e.currentTarget && close()}
        >
          <div className="bulk-modal__card">
            <div className="bulk-modal__head">
              <div className="grow">
                <h2 id="bulk-title">Bulk upload — {TITLES[slug]}</h2>
                <p className="bulk__muted">Add and update many records at once from a CSV file.</p>
              </div>
              <button type="button" className="bulk__btn bulk__btn--ghost bulk__btn--small" onClick={close} aria-label="Close">
                <X />
              </button>
            </div>
            <BulkImportPanel state={state} theme="payload" onClose={close} />
          </div>
        </div>
      )}
    </div>
  )
}
