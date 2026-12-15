import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import React from 'react'

import { getStaffContext } from '@/utilities/getStaffContext'

import { MEDIA_PREVIEW, toImage } from '../_records/image'
import { NoAccess } from '../_records/NoAccess'
import { DestinationsTable, type DestinationRow } from './DestinationsTable'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Destinations — Staff Dashboard',
  robots: { index: false, follow: false, nocache: true },
}

export default async function DestinationsPage() {
  const ctx = await getStaffContext()
  if (!ctx) redirect('/dashboard/staff-login')
  const access = ctx.access('destinations')
  if (!access.read) return <NoAccess what="destinations" />

  const [{ docs }, programs, universities] = await Promise.all([
    ctx.payload.find({
      collection: 'destinations',
      depth: 1,
      pagination: false,
      sort: 'displayOrder',
      user: ctx.user,
      overrideAccess: false,
      select: {
        name: true,
        slug: true,
        region: true,
        capital: true,
        language: true,
        cardDescription: true,
        about: true,
        whyStudy: true,
        photo: true,
        flagImage: true,
        displayOrder: true,
        active: true,
        updatedAt: true,
        createdAt: true,
      },
      populate: { media: MEDIA_PREVIEW },
    }),
    ctx.payload.find({
      collection: 'programs',
      depth: 0,
      pagination: false,
      select: { destination: true },
    }),
    ctx.payload.find({
      collection: 'universities',
      depth: 0,
      pagination: false,
      select: { country: true },
    }),
  ])

  // Number of programs per destination.
  const counts = new Map<number, number>()
  for (const p of programs.docs) {
    const id = typeof p.destination === 'object' ? p.destination?.id : p.destination
    if (id != null) counts.set(id, (counts.get(id) || 0) + 1)
  }
  const uniCounts = new Map<number, number>()
  for (const u of universities.docs) {
    const id = typeof u.country === 'object' ? u.country?.id : u.country
    if (id != null) uniCounts.set(id, (uniCounts.get(id) || 0) + 1)
  }

  const rows: DestinationRow[] = docs.map((d) => ({
    id: d.id,
    name: d.name,
    region: d.region ?? null,
    capital: d.capital ?? null,
    language: d.language ?? null,
    slug: d.slug ?? null,
    cardDescription: d.cardDescription ?? '',
    about: d.about ?? '',
    whyStudy: (d.whyStudy || []).map((w) => w.point).filter(Boolean),
    photo: toImage(d.photo, 'medium'),
    flag: toImage(d.flagImage),
    displayOrder: d.displayOrder ?? null,
    active: d.active ?? true,
    updatedAt: d.updatedAt,
    createdAt: d.createdAt,
    programs: counts.get(d.id) || 0,
    universities: uniCounts.get(d.id) || 0,
  }))

  return <DestinationsTable rows={rows} access={access} canUseAdmin={ctx.canAccessAdmin} />
}
