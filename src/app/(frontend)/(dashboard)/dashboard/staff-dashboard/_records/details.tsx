'use client'

import { ExternalLink } from 'lucide-react'
import React from 'react'

import { cn } from '@/utilities/ui'

import type { ImageValue } from './image'

/* Building blocks for the "View" pop-up of the dashboard tables. */

const Empty = () => <span className="text-muted-foreground">—</span>

const isEmpty = (v: React.ReactNode) =>
  v === null || v === undefined || v === false || v === '' || (Array.isArray(v) && v.length === 0)

/** Picture (or initials / colour) + title + subtitle + badges at the top of the pop-up. */
export function DetailHero({
  image,
  initials,
  color,
  title,
  subtitle,
  badges,
}: {
  image?: string | null
  initials?: string
  color?: string | null
  title: string
  subtitle?: React.ReactNode
  badges?: React.ReactNode
}) {
  return (
    <div className="flex items-start gap-4">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" className="size-16 shrink-0 rounded-xl border bg-white object-contain p-1" />
      ) : (
        <div
          className="flex size-16 shrink-0 items-center justify-center rounded-xl border bg-muted text-lg font-semibold"
          style={color ? { background: color, color: '#fff' } : undefined}
          aria-hidden
        >
          {initials ?? title.slice(0, 2).toUpperCase()}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <h2 className="text-lg leading-tight font-semibold break-words">{title}</h2>
        {subtitle && <div className="mt-0.5 text-sm text-muted-foreground">{subtitle}</div>}
        {badges && <div className="mt-2 flex flex-wrap gap-1.5">{badges}</div>}
      </div>
    </div>
  )
}

export type DetailItem = {
  label: string
  value: React.ReactNode
  /** Spans both columns. */
  wide?: boolean
}

/** A titled section of the pop-up. */
export function DetailSection({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn('grid gap-2', className)}>
      <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{title}</h3>
      {children}
    </section>
  )
}

/** Label / value pairs in two columns; empty values show a dash. */
export function DetailGrid({ items }: { items: DetailItem[] }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 rounded-lg border bg-muted/20 p-4 sm:grid-cols-2">
      {items.map((it) => (
        <div key={it.label} className={cn('grid min-w-0 gap-0.5', it.wide && 'sm:col-span-2')}>
          <dt className="text-xs text-muted-foreground">{it.label}</dt>
          <dd className="text-sm break-words">{isEmpty(it.value) ? <Empty /> : it.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** A block of longer text (keeps line breaks). Hidden when empty unless `always`. */
export function DetailText({ title, text, always }: { title: string; text?: string | null; always?: boolean }) {
  if (!text && !always) return null
  return (
    <DetailSection title={title}>
      <p className="text-sm leading-relaxed whitespace-pre-wrap">{text || <Empty />}</p>
    </DetailSection>
  )
}

/** A bulleted list. Hidden when empty. */
export function DetailList({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null
  return (
    <DetailSection title={title}>
      <ul className="grid list-disc gap-1 pl-5 text-sm">
        {items.map((it, i) => (
          <li key={i}>{it}</li>
        ))}
      </ul>
    </DetailSection>
  )
}

/** Image thumbnails that open the full picture in a new tab. Hidden when empty. */
export function DetailImages({
  title,
  images,
  className = 'grid-cols-3 sm:grid-cols-4',
  aspect = 'aspect-square',
}: {
  title: string
  images: (ImageValue | null | undefined)[]
  className?: string
  aspect?: string
}) {
  const list = images.filter((i): i is ImageValue => Boolean(i?.url))
  if (!list.length) return null
  return (
    <DetailSection title={title}>
      <div className={cn('grid gap-2', className)}>
        {list.map((img) => (
          <a
            key={img.id}
            href={img.full || img.url}
            target="_blank"
            rel="noopener noreferrer"
            className={cn('overflow-hidden rounded-lg border bg-muted transition hover:opacity-90', aspect)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.url} alt="" className="size-full object-cover" />
          </a>
        ))}
      </div>
    </DetailSection>
  )
}

/** An external link, or a dash. */
export function DetailLink({ href, children }: { href?: string | null; children?: React.ReactNode }) {
  if (!href) return <Empty />
  const external = /^https?:\/\//.test(href)
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      className="inline-flex max-w-full items-center gap-1 text-primary hover:underline"
    >
      <span className="truncate">{children ?? href}</span>
      <ExternalLink className="size-3 shrink-0" />
    </a>
  )
}

/** "15 Dec 2026, 13:05" */
export const fmtDateTime = (iso?: string | null) =>
  iso
    ? new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso))
    : '—'
