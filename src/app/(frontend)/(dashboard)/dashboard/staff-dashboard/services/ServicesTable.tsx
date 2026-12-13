'use client'

import { BriefcaseBusiness } from 'lucide-react'
import React, { useState } from 'react'

import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import type { CollectionAccess } from '@/utilities/getStaffContext'

import { ActiveSwitch, bool, CreateForm, F, FormSection, num, str } from '../_records/form'
import { timeAgo } from '../_records/format'
import { type Column, RecordsTable } from '../_records/RecordsTable'

export type ServiceRow = {
  id: number
  title: string
  summary: string
  color: string | null
  highlights: number
  displayOrder: number | null
  active: boolean
  updatedAt: string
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
    sortValue: (r) => r.highlights,
    cell: (r) => <span className="tabular-nums">{r.highlights}</span>,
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
        { label: 'Included items', value: rows.reduce((n, r) => n + r.highlights, 0), hint: 'across all services' },
      ]}
      renderCreateForm={(done) => <ServiceForm done={done} />}
    />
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
