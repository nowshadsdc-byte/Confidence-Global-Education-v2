import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import React from 'react'

import { getStaffContext } from '@/utilities/getStaffContext'

import { MEDIA_PREVIEW, toImage, toImages } from '../_records/image'
import { NoAccess } from '../_records/NoAccess'
import { UniversitiesTable, type UniversityRow } from './UniversitiesTable'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Universities — Staff Dashboard',
  robots: { index: false, follow: false, nocache: true },
}

export default async function UniversitiesPage() {
  const ctx = await getStaffContext()
  if (!ctx) redirect('/dashboard/staff-login')
  const access = ctx.access('universities')
  if (!access.read) return <NoAccess what="universities" />

  const [{ docs }, destinations, programs] = await Promise.all([
    ctx.payload.find({
      collection: 'universities',
      depth: 1,
      pagination: false,
      sort: 'name',
      user: ctx.user,
      overrideAccess: false,
      select: {
        name: true,
        abbreviation: true,
        country: true,
        city: true,
        shortDescription: true,
        websiteUrl: true,
        websiteLabel: true,
        youtubeUrl: true,
        presentOffer: true,
        featuredOffer: true,
        slug: true,
        logo: true,
        featuredImage: true,
        gallery: true,
        updatedAt: true,
        createdAt: true,
      },
      populate: {
        destinations: { name: true },
        media: MEDIA_PREVIEW,
      },
    }),
    ctx.payload.find({
      collection: 'destinations',
      depth: 0,
      pagination: false,
      sort: 'name',
      select: { name: true },
    }),
    ctx.payload.find({
      collection: 'programs',
      depth: 0,
      pagination: false,
      select: { university: true },
    }),
  ])

  // Number of programs per university.
  const counts = new Map<number, number>()
  for (const p of programs.docs) {
    const id = typeof p.university === 'object' ? p.university?.id : p.university
    if (id != null) counts.set(id, (counts.get(id) || 0) + 1)
  }

  const rows: UniversityRow[] = docs.map((u) => {
    const country = u.country && typeof u.country === 'object' ? u.country : null
    return {
      id: u.id,
      name: u.name,
      abbreviation: u.abbreviation ?? '',
      countryId: String(country ? country.id : (u.country ?? '')),
      countryName: country?.name ?? '',
      city: u.city ?? '',
      shortDescription: u.shortDescription ?? '',
      websiteUrl: u.websiteUrl ?? '',
      websiteLabel: u.websiteLabel ?? '',
      youtubeUrl: u.youtubeUrl ?? '',
      presentOffer: u.presentOffer ?? '',
      featuredOffer: Boolean(u.featuredOffer),
      slug: u.slug,
      logo: toImage(u.logo),
      featuredImage: toImage(u.featuredImage, 'medium'),
      gallery: toImages(u.gallery),
      programs: counts.get(u.id) || 0,
      updatedAt: u.updatedAt,
      createdAt: u.createdAt,
    }
  })

  return (
    <UniversitiesTable
      rows={rows}
      access={access}
      canUseAdmin={ctx.canAccessAdmin}
      destinations={destinations.docs.map((d) => ({ value: String(d.id), label: d.name }))}
    />
  )
}
