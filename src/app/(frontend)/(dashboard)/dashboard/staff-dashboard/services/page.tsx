import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import React from 'react'

import { getStaffContext } from '@/utilities/getStaffContext'

import { MEDIA_PREVIEW, toImage } from '../_records/image'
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
    depth: 1,
    pagination: false,
    sort: 'displayOrder',
    user: ctx.user,
    overrideAccess: false,
    select: {
      title: true,
      slug: true,
      summary: true,
      description: true,
      color: true,
      image: true,
      highlights: true,
      displayOrder: true,
      active: true,
      updatedAt: true,
      createdAt: true,
    },
    populate: { media: MEDIA_PREVIEW },
  })

  const rows: ServiceRow[] = docs.map((s) => ({
    id: s.id,
    title: s.title,
    summary: s.summary,
    description: s.description ?? '',
    color: s.color ?? null,
    image: toImage(s.image, 'medium'),
    slug: s.slug ?? null,
    highlights: (s.highlights || []).map((h) => h.label).filter(Boolean),
    displayOrder: s.displayOrder ?? null,
    active: s.active ?? true,
    updatedAt: s.updatedAt,
    createdAt: s.createdAt,
  }))

  return <ServicesTable rows={rows} access={access} canUseAdmin={ctx.canAccessAdmin} />
}
