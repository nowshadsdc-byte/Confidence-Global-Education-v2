'use client'

import { Globe2, MapPin } from 'lucide-react'
import React from 'react'

import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import type { CollectionAccess } from '@/utilities/getStaffContext'

import {
  DetailGrid,
  DetailHero,
  DetailImages,
  DetailLink,
  DetailList,
  DetailSection,
  DetailText,
  fmtDateTime,
} from '../_records/details'
import { ActiveSwitch, bool, CreateForm, F, FormSection, num, str } from '../_records/form'
import type { ImageValue } from '../_records/image'
import { StatusBadge } from '../_records/RecordsTable'
import { BulkImportButton } from '../_records/BulkImportButton'
import { type Column, RecordsTable } from '../_records/RecordsTable'
import { timeAgo } from '../_records/format'

export type DestinationRow = {
  id: number
  name: string
  region: string | null
  capital: string | null
  language: string | null
  slug: string | null
  cardDescription: string
  about: string
  whyStudy: string[]
  photo: ImageValue | null
  flag: ImageValue | null
  displayOrder: number | null
  active: boolean
  updatedAt: string
  createdAt: string
  programs: number
  universities: number
}

const columns: Column<DestinationRow>[] = [
  {
    key: 'name',
    header: 'Destination',
    sortValue: (r) => r.name,
    cell: (r) => (
      <div className="flex items-center gap-3">
        <div className="flex size-9 items-center justify-center rounded-lg bg-muted text-sm font-semibold">
          {r.name.slice(0, 2).toUpperCase()}
        </div>
        <div>
          <div className="font-medium">{r.name}</div>
          {r.capital && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="size-3" /> {r.capital}
            </div>
          )}
        </div>
      </div>
    ),
  },
  {
    key: 'region',
    header: 'Region',
    sortValue: (r) => r.region,
    cell: (r) => (r.region ? <Badge variant="secondary">{r.region}</Badge> : <Dash />),
  },
  {
    key: 'language',
    header: 'Language',
    className: 'hidden md:table-cell',
    sortValue: (r) => r.language,
    cell: (r) => r.language || <Dash />,
  },
  {
    key: 'programs',
    header: 'Programs',
    sortValue: (r) => r.programs,
    cell: (r) => <span className="tabular-nums">{r.programs}</span>,
  },
  {
    key: 'order',
    header: 'Order',
    className: 'hidden lg:table-cell',
    sortValue: (r) => r.displayOrder ?? 9999,
    cell: (r) => <span className="tabular-nums text-muted-foreground">{r.displayOrder ?? '—'}</span>,
  },
  {
    key: 'updated',
    header: 'Updated',
    className: 'hidden xl:table-cell',
    sortValue: (r) => r.updatedAt,
    cell: (r) => <span className="text-muted-foreground" suppressHydrationWarning>{timeAgo(r.updatedAt)}</span>,
  },
]

const Dash = () => <span className="text-muted-foreground">—</span>

export function DestinationsTable({ rows, access, canUseAdmin }: { rows: DestinationRow[]; access: CollectionAccess; canUseAdmin?: boolean }) {
  const regions = new Set(rows.map((r) => r.region).filter(Boolean)).size
  return (
    <RecordsTable
      slug="destinations"
      singular="Destination"
      plural="Destinations"
      description="Countries students can study in. Shown on the home page and destination pages."
      icon={<Globe2 className="size-5" />}
      rows={rows}
      columns={columns}
      access={access}
      headerActions={<BulkImportButton slug="destinations" plural="Destinations" access={access} />}
      canUseAdmin={canUseAdmin}
      searchText={(r) => [r.name, r.region, r.capital, r.language].join(' ')}
      rowTitle={(r) => r.name}
      extraStats={[{ label: 'Regions', value: regions }]}
      renderDetails={(r) => <DestinationDetails row={r} />}
      renderCreateForm={(done) => (
        <CreateForm
          slug="destinations"
          singular="Destination"
          done={done}
          toData={(f) => {
            const name = str(f, 'name')
            if (!name) return 'Please enter the destination name.'
            return {
              name,
              region: str(f, 'region'),
              capital: str(f, 'capital'),
              language: str(f, 'language'),
              cardDescription: str(f, 'cardDescription'),
              displayOrder: num(f, 'displayOrder'),
              active: bool(f, 'active'),
            }
          }}
        >
          <FormSection title="Basics">
            <F label="Country name" htmlFor="d-name" required>
              <Input id="d-name" name="name" placeholder="e.g. Canada" autoFocus required />
            </F>
            <div className="grid gap-4 sm:grid-cols-3">
              <F label="Region" htmlFor="d-region" hint="Small label on the card">
                <Input id="d-region" name="region" placeholder="North America" />
              </F>
              <F label="Capital" htmlFor="d-capital">
                <Input id="d-capital" name="capital" placeholder="Ottawa" />
              </F>
              <F label="Language" htmlFor="d-language">
                <Input id="d-language" name="language" placeholder="English, French" />
              </F>
            </div>
          </FormSection>
          <FormSection title="Card">
            <F label="Card description" htmlFor="d-desc" hint="Text shown on the home page card.">
              <Textarea id="d-desc" name="cardDescription" rows={3} />
            </F>
            <F label="Display order" htmlFor="d-order" hint="Lower numbers are shown first." className="sm:max-w-40">
              <Input id="d-order" name="displayOrder" type="number" inputMode="numeric" />
            </F>
          </FormSection>
          <ActiveSwitch />
        </CreateForm>
      )}
    />
  )
}

function DestinationDetails({ row: r }: { row: DestinationRow }) {
  return (
    <>
      <DetailHero
        image={r.flag?.url}
        title={r.name}
        subtitle={[r.capital && `Capital: ${r.capital}`, r.region].filter(Boolean).join(' · ')}
        badges={
          <>
            <StatusBadge active={r.active} />
            <Badge variant="secondary">
              {r.universities} {r.universities === 1 ? 'university' : 'universities'}
            </Badge>
            <Badge variant="secondary">
              {r.programs} {r.programs === 1 ? 'program' : 'programs'}
            </Badge>
          </>
        }
      />
      <DetailImages title="Card photo" images={[r.photo]} className="grid-cols-1" aspect="aspect-video" />
      <DetailSection title="Details">
        <DetailGrid
          items={[
            { label: 'Country', value: r.name },
            { label: 'Region', value: r.region },
            { label: 'Capital', value: r.capital },
            { label: 'Language', value: r.language },
            { label: 'Universities', value: r.universities },
            { label: 'Programs', value: r.programs },
            { label: 'Display order', value: r.displayOrder },
            {
              label: 'Website page',
              value: r.slug && r.active && <DetailLink href={`/destinations/${r.slug}`}>/destinations/{r.slug}</DetailLink>,
            },
            { label: 'Added', value: fmtDateTime(r.createdAt) },
            { label: 'Last updated', value: fmtDateTime(r.updatedAt) },
          ]}
        />
      </DetailSection>
      <DetailText title="Card description" text={r.cardDescription} />
      <DetailText title="About" text={r.about} />
      <DetailList title="Why study here" items={r.whyStudy} />
    </>
  )
}
