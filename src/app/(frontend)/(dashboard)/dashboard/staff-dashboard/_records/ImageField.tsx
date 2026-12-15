'use client'

import { ImagePlus, Loader2, X } from 'lucide-react'
import React, { useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { cn } from '@/utilities/ui'

import { uploadImage } from './actions'

import type { ImageValue } from './image'

export type { ImageValue }

const ACCEPT = 'image/jpeg,image/png,image/webp,image/gif,image/svg+xml'
const MAX_BYTES = 5 * 1024 * 1024

/** Uploads the files one by one (each under the server-action size limit). */
async function uploadAll(slug: string, files: File[], onError: (msg: string) => void) {
  const out: ImageValue[] = []
  for (const file of files) {
    if (file.size > MAX_BYTES) {
      onError(`“${file.name}” is larger than 5 MB.`)
      continue
    }
    const form = new FormData()
    form.append('file', file)
    const res = await uploadImage(slug, form)
    if (res.ok) out.push(res.image)
    else onError(res.error)
  }
  return out
}

function Thumb({ image, alt, onRemove, className }: { image: ImageValue; alt: string; onRemove: () => void; className?: string }) {
  return (
    <div className={cn('group relative overflow-hidden rounded-lg border bg-muted', className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image.url} alt={alt} className="size-full object-contain" />
      <button
        type="button"
        onClick={onRemove}
        className="absolute top-1 right-1 rounded-full bg-background/90 p-1 text-foreground shadow-sm transition hover:bg-red-600 hover:text-white"
        aria-label={`Remove ${alt}`}
      >
        <X className="size-3.5" />
      </button>
    </div>
  )
}

/** One image (e.g. a logo): pick a file, it is uploaded at once and previewed. */
export function ImageField({
  slug,
  label,
  value,
  onChange,
  onBusy,
  aspect = 'aspect-video',
}: {
  /** The dashboard collection the image is for (permission check). */
  slug: string
  label: string
  value: ImageValue | null
  onChange: (v: ImageValue | null) => void
  onBusy?: (busy: boolean) => void
  aspect?: string
}) {
  const ref = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const pick = async (files: FileList | null) => {
    const file = files?.[0]
    if (!file) return
    setError('')
    setBusy(true)
    onBusy?.(true)
    const [image] = await uploadAll(slug, [file], setError)
    if (image) onChange(image)
    setBusy(false)
    onBusy?.(false)
    if (ref.current) ref.current.value = ''
  }

  return (
    <div className="grid gap-2">
      <input ref={ref} type="file" accept={ACCEPT} className="hidden" onChange={(e) => pick(e.target.files)} />
      {value ? (
        <Thumb image={value} alt={label} onRemove={() => onChange(null)} className={cn('w-full', aspect)} />
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={() => ref.current?.click()}
          className={cn(
            'flex w-full flex-col items-center justify-center gap-1 rounded-lg border border-dashed bg-muted/30 text-sm text-muted-foreground transition hover:bg-muted/60 disabled:opacity-60',
            aspect,
          )}
        >
          {busy ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
          {busy ? 'Uploading…' : `Add ${label.toLowerCase()}`}
        </button>
      )}
      {value && (
        <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => ref.current?.click()}>
          {busy ? <Loader2 className="animate-spin" /> : <ImagePlus />} {busy ? 'Uploading…' : 'Replace'}
        </Button>
      )}
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  )
}

/** Several images (a gallery): pick many files at once; each can be removed. */
export function GalleryField({
  slug,
  value,
  onChange,
  onBusy,
}: {
  slug: string
  value: ImageValue[]
  onChange: (v: ImageValue[]) => void
  onBusy?: (busy: boolean) => void
}) {
  const ref = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState<string[]>([])

  const pick = async (files: FileList | null) => {
    const list = Array.from(files || [])
    if (!list.length) return
    const found: string[] = []
    setErrors([])
    setBusy(true)
    onBusy?.(true)
    const images = await uploadAll(slug, list, (msg) => found.push(msg))
    onChange([...value, ...images])
    setErrors(found)
    setBusy(false)
    onBusy?.(false)
    if (ref.current) ref.current.value = ''
  }

  return (
    <div className="grid gap-2">
      <input ref={ref} type="file" accept={ACCEPT} multiple className="hidden" onChange={(e) => pick(e.target.files)} />
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {value.map((image, i) => (
          <Thumb
            key={image.id}
            image={image}
            alt={`Gallery picture ${i + 1}`}
            onRemove={() => onChange(value.filter((v) => v.id !== image.id))}
            className="aspect-square"
          />
        ))}
        <button
          type="button"
          disabled={busy}
          onClick={() => ref.current?.click()}
          className="flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border border-dashed bg-muted/30 text-xs text-muted-foreground transition hover:bg-muted/60 disabled:opacity-60"
        >
          {busy ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
          {busy ? 'Uploading…' : 'Add pictures'}
        </button>
      </div>
      {errors.map((e) => (
        <p key={e} className="text-xs text-red-600 dark:text-red-400">
          {e}
        </p>
      ))}
    </div>
  )
}
