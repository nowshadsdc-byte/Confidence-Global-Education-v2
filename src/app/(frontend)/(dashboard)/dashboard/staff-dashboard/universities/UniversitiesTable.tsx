'use client'

import { ExternalLink, Landmark, MapPin, Sparkles, Star, Youtube } from 'lucide-react'
import React, { useState } from 'react'

import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import type { CollectionAccess } from '@/utilities/getStaffContext'

import {
  DetailGrid,
  DetailHero,
  DetailImages,
  DetailLink,
  DetailSection,
  DetailText,
  fmtDateTime,
} from '../_records/details'
import { CreateForm, F, FormSection, str } from '../_records/form'
import { timeAgo } from '../_records/format'
import { GalleryField, ImageField, type ImageValue } from '../_records/ImageField'
import { BulkImportButton } from '../_records/BulkImportButton'
import { type Column, RecordsTable } from '../_records/RecordsTable'

type Option = { label: string; value: string }

export type UniversityRow = {
  id: number
  name: string
  abbreviation: string
  countryId: string
  countryName: string
  city: string
  shortDescription: string
  websiteUrl: string
  websiteLabel: string
  youtubeUrl: string
  presentOffer: string
  featuredOffer: boolean
  slug: string
  logo: ImageValue | null
  featuredImage: ImageValue | null
  gallery: ImageValue[]
  programs: number
  updatedAt: string
  createdAt: string
}

const Dash = () => <span className="text-muted-foreground">—</span>

const columns: Column<UniversityRow>[] = [
  {
    key: 'name',
    header: 'University',
    sortValue: (r) => r.name,
    cell: (r) => (
      <div className="flex items-center gap-3">
        {r.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={r.logo.url} alt="" className="size-9 rounded-lg border bg-white object-contain p-0.5" />
        ) : (
          <div className="flex size-9 items-center justify-center rounded-lg bg-muted text-xs font-semibold">
            {(r.abbreviation || r.name).slice(0, 3).toUpperCase()}
          </div>
        )}
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 font-medium">
            {r.name}
            {r.featuredOffer && <Star className="size-3.5 fill-amber-400 text-amber-500" aria-label="Featured offer" />}
          </div>
          {r.city && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="size-3" /> {r.city}
            </div>
          )}
        </div>
      </div>
    ),
  },
  {
    key: 'abbreviation',
    header: 'Abbreviation',
    sortValue: (r) => r.abbreviation,
    cell: (r) => (r.abbreviation ? <Badge variant="outline">{r.abbreviation}</Badge> : <Dash />),
  },
  {
    key: 'country',
    header: 'Country',
    sortValue: (r) => r.countryName,
    cell: (r) => (r.countryName ? <Badge variant="secondary">{r.countryName}</Badge> : <Dash />),
  },
  {
    key: 'offer',
    header: 'Present offer',
    className: 'hidden md:table-cell',
    sortValue: (r) => (r.featuredOffer ? 0 : r.presentOffer ? 1 : 2),
    cell: (r) =>
      r.presentOffer || r.featuredOffer ? (
        <div className="grid max-w-64 gap-1">
          {r.featuredOffer && (
            <Badge className="w-fit gap-1 border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300" variant="outline">
              <Sparkles className="size-3" /> Featured
            </Badge>
          )}
          {r.presentOffer && <span className="line-clamp-2 text-sm">{r.presentOffer}</span>}
        </div>
      ) : (
        <Dash />
      ),
  },
  {
    key: 'programs',
    header: 'Programs',
    sortValue: (r) => r.programs,
    cell: (r) => <span className="tabular-nums">{r.programs}</span>,
  },
  {
    key: 'media',
    header: 'Media',
    className: 'hidden lg:table-cell',
    cell: (r) => {
      const n = (r.logo ? 1 : 0) + (r.featuredImage ? 1 : 0) + r.gallery.length
      return n ? (
        <div className="flex items-center gap-1.5">
          {[r.featuredImage, ...r.gallery].filter(Boolean).slice(0, 3).map((img) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={img!.id} src={img!.url} alt="" className="size-7 rounded border object-cover" />
          ))}
          <span className="text-xs text-muted-foreground tabular-nums">
            {n} {n === 1 ? 'image' : 'images'}
          </span>
        </div>
      ) : (
        <Dash />
      )
    },
  },
  {
    key: 'links',
    header: 'Links',
    className: 'hidden md:table-cell',
    cell: (r) =>
      r.websiteUrl || r.youtubeUrl ? (
        <div className="flex items-center gap-3 text-sm">
          {r.websiteUrl && (
            <a
              href={r.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-primary hover:underline"
            >
              {r.websiteLabel || 'Explore'} <ExternalLink className="size-3" />
            </a>
          )}
          {r.youtubeUrl && (
            <a
              href={r.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground"
              aria-label="YouTube video"
            >
              <Youtube className="size-4" />
            </a>
          )}
        </div>
      ) : (
        <Dash />
      ),
  },
  {
    key: 'updated',
    header: 'Updated',
    className: 'hidden xl:table-cell',
    sortValue: (r) => r.updatedAt,
    cell: (r) => (
      <span className="text-muted-foreground" suppressHydrationWarning>
        {timeAgo(r.updatedAt)}
      </span>
    ),
  },
]

export function UniversitiesTable({
  rows,
  access,
  canUseAdmin,
  destinations,
}: {
  rows: UniversityRow[]
  access: CollectionAccess
  canUseAdmin?: boolean
  destinations: Option[]
}) {
  const countries = new Set(rows.map((r) => r.countryId).filter(Boolean)).size
  const programs = rows.reduce((n, r) => n + r.programs, 0)
  const featured = rows.filter((r) => r.featuredOffer).length

  return (
    <RecordsTable
      slug="universities"
      singular="University"
      plural="Universities"
      description="Universities that programs belong to. Each one is in one destination country."
      icon={<Landmark className="size-5" />}
      rows={rows}
      columns={columns}
      access={access}
      headerActions={<BulkImportButton slug="universities" plural="Universities" access={access} />}
      canUseAdmin={canUseAdmin}
      hasStatus={false}
      createDescription="Fill in the details, links and pictures of the university."
      searchText={(r) => [r.name, r.abbreviation, r.city, r.countryName].join(' ')}
      rowTitle={(r) => r.name}
      extraStats={[
        { label: 'Countries', value: countries, hint: 'with at least one university' },
        { label: 'Featured offers', value: featured, hint: 'highlighted on destination pages' },
        { label: 'Programs', value: programs, hint: 'linked to these universities' },
      ]}
      renderCreateForm={(done) => <UniversityForm destinations={destinations} done={done} />}
      renderEditForm={(row, done) => <UniversityForm destinations={destinations} row={row} done={done} />}
      renderDetails={(r) => <UniversityDetails row={r} />}
    />
  )
}

function UniversityDetails({ row: r }: { row: UniversityRow }) {
  return (
    <>
      <DetailHero
        image={r.logo?.url}
        initials={(r.abbreviation || r.name).slice(0, 3).toUpperCase()}
        title={r.name}
        subtitle={[r.city, r.countryName].filter(Boolean).join(', ')}
        badges={
          <>
            {r.abbreviation && <Badge variant="outline">{r.abbreviation}</Badge>}
            {r.featuredOffer && (
              <Badge variant="outline" className="gap-1 border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300">
                <Sparkles className="size-3" /> Featured offer
              </Badge>
            )}
            <Badge variant="secondary">
              {r.programs} {r.programs === 1 ? 'program' : 'programs'}
            </Badge>
          </>
        }
      />
      <DetailImages title="Featured image" images={[r.featuredImage]} className="grid-cols-1" aspect="aspect-video" />
      <DetailText title="Present offer" text={r.presentOffer} />
      <DetailText title="Short description" text={r.shortDescription} />
      <DetailSection title="Details">
        <DetailGrid
          items={[
            { label: 'University name', value: r.name },
            { label: 'Abbreviation', value: r.abbreviation },
            { label: 'Country', value: r.countryName },
            { label: 'City', value: r.city },
            { label: 'Programs', value: r.programs },
            { label: 'Website button label', value: r.websiteLabel },
            { label: 'Featured offer', value: r.featuredOffer ? 'Yes — highlighted' : 'No' },
            {
              label: 'University page',
              value: r.slug && <DetailLink href={`/universities/${r.slug}`}>/universities/{r.slug}</DetailLink>,
            },
            {
              label: 'Website',
              value: r.websiteUrl && <DetailLink href={r.websiteUrl} />,
              wide: true,
            },
            {
              label: 'YouTube video',
              value: r.youtubeUrl && <DetailLink href={r.youtubeUrl} />,
              wide: true,
            },
            { label: 'Added', value: fmtDateTime(r.createdAt) },
            { label: 'Last updated', value: fmtDateTime(r.updatedAt) },
          ]}
        />
      </DetailSection>
      <DetailImages title={`Gallery (${r.gallery.length})`} images={r.gallery} />
    </>
  )
}

function UniversityForm({
  destinations,
  row,
  done,
}: {
  destinations: Option[]
  /** The university being edited; empty for a new one. */
  row?: UniversityRow
  done: () => void
}) {
  const [country, setCountry] = useState(row?.countryId ?? '')
  const [logo, setLogo] = useState<ImageValue | null>(row?.logo ?? null)
  const [featuredImage, setFeaturedImage] = useState<ImageValue | null>(row?.featuredImage ?? null)
  const [gallery, setGallery] = useState<ImageValue[]>(row?.gallery ?? [])
  const [featuredOffer, setFeaturedOffer] = useState(row?.featuredOffer ?? false)
  const [uploads, setUploads] = useState(0)
  const onBusy = (busy: boolean) => setUploads((n) => n + (busy ? 1 : -1))
  const editing = Boolean(row)
  // When editing, an emptied field is cleared (null); when adding, it is just left out.
  const text = (f: FormData, k: string) => str(f, k) ?? (editing ? null : undefined)

  return (
    <CreateForm
      slug="universities"
      singular="University"
      id={row?.id}
      busy={uploads > 0}
      done={done}
      toData={(f) => {
        const name = str(f, 'name')
        if (!name) return 'Please enter the university name.'
        if (!country) return 'Please choose the country.'
        return {
          name,
          abbreviation: text(f, 'abbreviation'),
          country: Number(country),
          city: text(f, 'city'),
          shortDescription: text(f, 'shortDescription'),
          websiteUrl: text(f, 'websiteUrl'),
          websiteLabel: str(f, 'websiteLabel') ?? 'Explore',
          youtubeUrl: text(f, 'youtubeUrl'),
          presentOffer: text(f, 'presentOffer'),
          featuredOffer,
          logo: logo?.id ?? (editing ? null : undefined),
          featuredImage: featuredImage?.id ?? (editing ? null : undefined),
          gallery: gallery.map((g) => g.id),
        }
      }}
    >
      <FormSection title="University">
        <div className="grid gap-4 sm:grid-cols-3">
          <F label="University name" htmlFor="u-name" required className="sm:col-span-2">
            <Input
              id="u-name"
              name="name"
              defaultValue={row?.name}
              placeholder="e.g. University of Toronto"
              autoFocus
              required
            />
          </F>
          <F label="Abbreviation name" htmlFor="u-abbreviation">
            <Input id="u-abbreviation" name="abbreviation" defaultValue={row?.abbreviation} placeholder="e.g. UofT" />
          </F>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <F label="Country" htmlFor="u-country" required>
            <Select value={country} onValueChange={setCountry}>
              <SelectTrigger id="u-country" className="w-full">
                <SelectValue placeholder={destinations.length ? 'Choose…' : 'Add a destination first'} />
              </SelectTrigger>
              <SelectContent>
                {destinations.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </F>
          <F label="City" htmlFor="u-city">
            <Input id="u-city" name="city" defaultValue={row?.city} placeholder="e.g. Toronto" />
          </F>
        </div>
        <F label="Short description" htmlFor="u-desc">
          <Textarea id="u-desc" name="shortDescription" defaultValue={row?.shortDescription} rows={3} />
        </F>
      </FormSection>

      <FormSection title="Offer">
        <F label="Present offer" htmlFor="u-offer" hint="Shown next to the university on its destination page.">
          <Input
            id="u-offer"
            name="presentOffer"
            defaultValue={row?.presentOffer}
            placeholder="e.g. Up to 50% tuition scholarship for 2027 intake"
          />
        </F>
        <label className="flex items-center justify-between gap-4 rounded-lg border bg-muted/30 px-4 py-3">
          <span>
            <span className="flex items-center gap-1.5 text-sm font-medium">
              <Sparkles className="size-4 text-amber-500" /> Highlight as featured offer
            </span>
            <span className="block text-xs text-muted-foreground">
              Shown with an animation in the “Featured offers” strip of the destination page.
            </span>
          </span>
          <Switch checked={featuredOffer} onCheckedChange={setFeaturedOffer} aria-label="Highlight as featured offer" />
        </label>
      </FormSection>

      <FormSection title="Links">
        <div className="grid gap-4 sm:grid-cols-3">
          <F label="Website link" htmlFor="u-website" className="sm:col-span-2">
            <Input
              id="u-website"
              name="websiteUrl"
              type="url"
              defaultValue={row?.websiteUrl}
              placeholder="https://www.example.edu"
            />
          </F>
          <F label="Link label" htmlFor="u-label" hint="Text of the website button.">
            <Input id="u-label" name="websiteLabel" defaultValue={row?.websiteLabel || 'Explore'} />
          </F>
        </div>
      </FormSection>

      <FormSection title="Media">
        <div className="grid gap-4 sm:grid-cols-3">
          <F label="Logo" htmlFor="u-logo" hint="Square or wide, on a plain background.">
            <ImageField
              slug="universities"
              label="Logo"
              value={logo}
              onChange={setLogo}
              onBusy={onBusy}
              aspect="aspect-square"
            />
          </F>
          <F label="Featured image" htmlFor="u-featured" hint="Main photo of the university." className="sm:col-span-2">
            <ImageField
              slug="universities"
              label="Featured image"
              value={featuredImage}
              onChange={setFeaturedImage}
              onBusy={onBusy}
            />
          </F>
        </div>
        <F label="Gallery pictures" htmlFor="u-gallery" hint="Pick several images at once. JPG, PNG, WebP, GIF or SVG, up to 5 MB each.">
          <GalleryField slug="universities" value={gallery} onChange={setGallery} onBusy={onBusy} />
        </F>
        <F label="YouTube video link" htmlFor="u-youtube">
          <Input
            id="u-youtube"
            name="youtubeUrl"
            type="url"
            defaultValue={row?.youtubeUrl}
            placeholder="https://www.youtube.com/watch?v=…"
          />
        </F>
      </FormSection>
    </CreateForm>
  )
}
