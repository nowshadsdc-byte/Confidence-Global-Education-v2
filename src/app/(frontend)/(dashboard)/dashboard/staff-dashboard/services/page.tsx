import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import React from 'react'

import { getStaffContext } from '@/utilities/getStaffContext'

import { NoAccess } from '../_records/NoAccess'
import { ServicesTable, type ServiceRow } from './ServicesTable'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Services — Staff Dashboard',
  robots: { index: false, follow: false, nocache: true },
}

export default async function ServicesPage() {
  const ctx = await getStaffContext()
  if (!ctx) redirect('/dashboard/staff-login')
  const access = ctx.access('services')
  if (!access.read) return <NoAccess what="services" />

  const { docs } = await ctx.payload.find({
    collection: 'services',
    depth: 0,
    pagination: false,
    sort: 'displayOrder',
    user: ctx.user,
    overrideAccess: false,
    select: { title: true, summary: true, color: true, highlights: true, displayOrder: true, active: true, updatedAt: true },
  })

  const rows: ServiceRow[] = docs.map((s) => ({
    id: s.id,
    title: s.title,
    summary: s.summary,
    color: s.color ?? null,
    highlights: s.highlights?.length ?? 0,
    displayOrder: s.displayOrder ?? null,
    active: s.active ?? true,
    updatedAt: s.updatedAt,
  }))

  return <ServicesTable rows={rows} access={access} canUseAdmin={ctx.canAccessAdmin} />
}
