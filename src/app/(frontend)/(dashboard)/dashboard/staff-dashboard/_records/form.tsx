'use client'

import { AlertCircle, Loader2 } from 'lucide-react'
import React, { useState, useTransition } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { DialogClose, DialogFooter } from '@/components/ui/dialog'
import { Field, FieldLabel } from '@/components/ui/field'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/utilities/ui'

import { createRecord, updateRecord } from './actions'

/**
 * Wraps a create form (or, with `id`, an edit form): submits through the server
 * action, shows errors and a toast.
 */
export function CreateForm({
  slug,
  singular,
  id,
  busy = false,
  done,
  toData,
  children,
}: {
  slug: string
  singular: string
  /** The record being edited. Without it, a new record is created. */
  id?: number
  /** Something is still in progress (e.g. an image upload): saving waits for it. */
  busy?: boolean
  done: () => void
  /** Converts the submitted form into the record data. Return a string to show a validation error. */
  toData: (form: FormData) => Record<string, unknown> | string
  children: React.ReactNode
}) {
  const [error, setError] = useState('')
  const [pending, start] = useTransition()

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = toData(new FormData(e.currentTarget))
    if (typeof data === 'string') return setError(data)
    setError('')
    start(async () => {
      const res = id == null ? await createRecord(slug, data) : await updateRecord(slug, id, data)
      if (!res.ok) return setError(res.error || 'Could not save.')
      toast.success(`${singular} ${id == null ? 'added' : 'updated'}`)
      done()
    })
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5" noValidate>
      {children}
      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="outline" disabled={pending}>
            Cancel
          </Button>
        </DialogClose>
        <Button type="submit" disabled={pending || busy}>
          {(pending || busy) && <Loader2 className="animate-spin" />}
          {pending
            ? 'Saving…'
            : busy
              ? 'Uploading…'
              : id == null
                ? `Save ${singular.toLowerCase()}`
                : 'Save changes'}
        </Button>
      </DialogFooter>
    </form>
  )
}

/** Section heading inside a form. */
export function FormSection({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <fieldset className={cn('grid gap-4', className)}>
      <legend className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</legend>
      {children}
    </fieldset>
  )
}

/** A label + input pair. */
export function F({
  label,
  htmlFor,
  required,
  hint,
  children,
  className,
}: {
  label: string
  htmlFor: string
  required?: boolean
  hint?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <Field className={className}>
      <FieldLabel htmlFor={htmlFor}>
        {label}
        {required && <span className="text-red-600">*</span>}
      </FieldLabel>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </Field>
  )
}

/** "Show on website" switch that submits as `active`. */
export function ActiveSwitch({ defaultChecked = true }: { defaultChecked?: boolean }) {
  const [on, setOn] = useState(defaultChecked)
  return (
    <label className="flex items-center justify-between gap-4 rounded-lg border bg-muted/30 px-4 py-3">
      <span>
        <span className="block text-sm font-medium">Show on website</span>
        <span className="block text-xs text-muted-foreground">You can hide it again at any time.</span>
      </span>
      <Switch checked={on} onCheckedChange={setOn} aria-label="Show on website" />
      <input type="hidden" name="active" value={on ? '1' : ''} />
    </label>
  )
}

/* ------------------------------ FormData helpers ------------------------------ */

export const str = (f: FormData, k: string) => {
  const v = String(f.get(k) ?? '').trim()
  return v || undefined
}

export const num = (f: FormData, k: string) => {
  const v = String(f.get(k) ?? '').trim()
  if (!v) return undefined
  const n = Number(v)
  return Number.isFinite(n) ? n : undefined
}

export const bool = (f: FormData, k: string) => f.get(k) === '1' || f.get(k) === 'on'
