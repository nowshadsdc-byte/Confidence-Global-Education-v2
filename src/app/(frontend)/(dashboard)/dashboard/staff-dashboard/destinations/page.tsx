import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import React from 'react'

import { getStaffContext } from '@/utilities/getStaffContext'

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

  const [{ docs }, programs] = await Promise.all([
    ctx.payload.find({
      collection: 'destinations',
      depth: 0,
      pagination: false,
      sort: 'displayOrder',
      user: ctx.user,
      overrideAccess: false,
      select: { name: true, region: true, capital: true, language: true, displayOrder: true, active: true, updatedAt: true },
    }),
    ctx.payload.find({
      collection: 'programs',
      depth: 0,
      pagination: false,
      select: { destination: true },
    }),
  ])

  // Number of programs per destination.
  const counts = new Map<number, number>()
  for (const p of programs.docs) {
    const id = typeof p.destination === 'object' ? p.destination?.id : p.destination
    if (id != null) counts.set(id, (counts.get(id) || 0) + 1)
  }

  const rows: DestinationRow[] = docs.map((d) => ({
    id: d.id,
    name: d.name,
    region: d.region ?? null,
    capital: d.capital ?? null,
    language: d.language ?? null,
    displayOrder: d.displayOrder ?? null,
    active: d.active ?? true,
    updatedAt: d.updatedAt,
    programs: counts.get(d.id) || 0,
  }))

  return <DestinationsTable rows={rows} access={access} canUseAdmin={ctx.canAccessAdmin} />
}
