'use client'

import { BriefcaseBusiness } from 'lucide-react'
import React, { useState } from 'react'

import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import type { CollectionAccess } from '@/utilities/getStaffContext'

import {
  DetailGrid,
  DetailHero,
  DetailImages,
  DetailList,
  DetailSection,
  DetailText,
  fmtDateTime,
} from '../_records/details'
import { ActiveSwitch, bool, CreateForm, F, FormSection, num, str } from '../_records/form'
import type { ImageValue } from '../_records/image'
import { timeAgo } from '../_records/format'
import { type Column, RecordsTable, StatusBadge } from '../_records/RecordsTable'

export type ServiceRow = {
  id: number
  title: string
  summary: string
  description: string
  color: string | null
  image: ImageValue | null
  slug: string | null
  highlights: string[]
  displayOrder: number | null
  active: boolean
  updatedAt: string
  createdAt: string
}

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i

const columns: Column<ServiceRow>[] = [
  {
    key: 'title',
    header: 'Service',
    sortValue: (r) => r.title,
    cell: (r) => (
      <div className="flex items-center gap-3">
        <span
          className="size-9 shrink-0 rounded-lg border shadow-xs"
          style={{ background: r.color && HEX.test(r.color) ? r.color : 'var(--muted)' }}
          aria-hidden
        />
        <div className="min-w-0">
          <div className="font-medium">{r.title}</div>
          <div className="line-clamp-1 max-w-md text-xs text-muted-foreground">{r.summary}</div>
        </div>
      </div>
    ),
  },
  {
    key: 'highlights',
    header: 'Included items',
    className: 'hidden md:table-cell',
    sortValue: (r) => r.highlights.length,
    cell: (r) => <span className="tabular-nums">{r.highlights.length}</span>,
  },
  {
    key: 'order',
    header: 'Order',
    sortValue: (r) => r.displayOrder ?? 9999,
    cell: (r) => <span className="tabular-nums text-muted-foreground">{r.displayOrder ?? '—'}</span>,
  },
  {
    key: 'updated',
    header: 'Updated',
    className: 'hidden lg:table-cell',
    sortValue: (r) => r.updatedAt,
    cell: (r) => (
      <span className="text-muted-foreground" suppressHydrationWarning>
        {timeAgo(r.updatedAt)}
      </span>
    ),
  },
]

export function ServicesTable({ rows, access, canUseAdmin }: { rows: ServiceRow[]; access: CollectionAccess; canUseAdmin?: boolean }) {
  return (
    <RecordsTable
      slug="services"
      singular="Service"
      plural="Services"
      description="Services shown on the Services page and the home page."
      icon={<BriefcaseBusiness className="size-5" />}
      rows={rows}
      columns={columns}
      access={access}
      canUseAdmin={canUseAdmin}
      searchText={(r) => `${r.title} ${r.summary}`}
      rowTitle={(r) => r.title}
      extraStats={[
        { label: 'Included items', value: rows.reduce((n, r) => n + r.highlights.length, 0), hint: 'across all services' },
      ]}
      renderCreateForm={(done) => <ServiceForm done={done} />}
      renderDetails={(r) => <ServiceDetails row={r} />}
    />
  )
}

function ServiceDetails({ row: r }: { row: ServiceRow }) {
  const color = r.color && HEX.test(r.color) ? r.color : null
  return (
    <>
      <DetailHero
        color={color}
        title={r.title}
        subtitle={r.summary}
        badges={<StatusBadge active={r.active} />}
      />
      <DetailImages title="Card picture" images={[r.image]} className="grid-cols-1" aspect="aspect-video" />
      <DetailText title="More details" text={r.description} />
      <DetailList title={`What’s included (${r.highlights.length})`} items={r.highlights} />
      <DetailSection title="Details">
        <DetailGrid
          items={[
            {
              label: 'Accent colour',
              value: r.color && (
                <span className="inline-flex items-center gap-2">
                  <span className="size-4 rounded border" style={{ background: color ?? undefined }} aria-hidden />
                  <code className="text-xs">{r.color}</code>
                </span>
              ),
            },
            { label: 'Display order', value: r.displayOrder },
            { label: 'Slug', value: r.slug },
            { label: 'Included items', value: r.highlights.length },
            { label: 'Added', value: fmtDateTime(r.createdAt) },
            { label: 'Last updated', value: fmtDateTime(r.updatedAt) },
          ]}
        />
      </DetailSection>
    </>
  )
}

function ServiceForm({ done }: { done: () => void }) {
  const [color, setColor] = useState('#5276af')
  return (
    <CreateForm
      slug="services"
      singular="Service"
      done={done}
      toData={(f) => {
        const title = str(f, 'title')
        const summary = str(f, 'summary')
        if (!title) return 'Please enter the service title.'
        if (!summary) return 'Please enter a short summary.'
        if (!HEX.test(color)) return 'Accent colour must be a hex colour, e.g. #5276af.'
        return {
          title,
          summary,
          description: str(f, 'description'),
          color,
          displayOrder: num(f, 'displayOrder') ?? 0,
          active: bool(f, 'active'),
        }
      }}
    >
      <FormSection title="Content">
        <F label="Title" htmlFor="s-title" required>
          <Input id="s-title" name="title" placeholder="e.g. Visa Support" autoFocus />
        </F>
        <F label="Summary" htmlFor="s-summary" required hint="Short text shown under the title.">
          <Textarea id="s-summary" name="summary" rows={2} />
        </F>
        <F label="More details" htmlFor="s-desc">
          <Textarea id="s-desc" name="description" rows={4} />
        </F>
      </FormSection>
      <FormSection title="Appearance">
        <div className="grid gap-4 sm:grid-cols-2">
          <F label="Accent colour" htmlFor="s-color">
            <div className="flex gap-2">
              <input
                type="color"
                aria-label="Pick accent colour"
                value={HEX.test(color) && color.length === 7 ? color : '#5276af'}
                onChange={(e) => setColor(e.target.value)}
                className="h-9 w-12 cursor-pointer rounded-md border bg-background p-1"
              />
              <Input id="s-color" value={color} onChange={(e) => setColor(e.target.value)} className="font-mono" />
            </div>
          </F>
          <F label="Display order" htmlFor="s-order" hint="Lower numbers are shown first.">
            <Input id="s-order" name="displayOrder" type="number" inputMode="numeric" defaultValue={0} />
          </F>
        </div>
      </FormSection>
      <ActiveSwitch />
    </CreateForm>
  )
}
