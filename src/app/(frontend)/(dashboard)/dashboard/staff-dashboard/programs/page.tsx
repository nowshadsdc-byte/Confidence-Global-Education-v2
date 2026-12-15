import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import React from 'react'

import { intakeMonths, programFields, programLevels } from '@/collections/Programs'
import { programUniversity } from '@/collections/Universities/programUniversity'
import { getStaffContext } from '@/utilities/getStaffContext'

import { NoAccess } from '../_records/NoAccess'
import { ProgramsTable, type ProgramRow } from './ProgramsTable'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Programs — Staff Dashboard',
  robots: { index: false, follow: false, nocache: true },
}

export default async function ProgramsPage() {
  const ctx = await getStaffContext()
  if (!ctx) redirect('/dashboard/staff-login')
  const access = ctx.access('programs')
  if (!access.read) return <NoAccess what="programs" />

  const [programs, destinations, universities] = await Promise.all([
    ctx.payload.find({
      collection: 'programs',
      depth: 1,
      pagination: false,
      sort: 'program',
      user: ctx.user,
      overrideAccess: false,
      populate: { destinations: { name: true } },
    }),
    ctx.payload.find({
      collection: 'destinations',
      depth: 0,
      pagination: false,
      sort: 'name',
      select: { name: true },
    }),
    ctx.payload.find({
      collection: 'universities',
      depth: 0,
      pagination: false,
      sort: 'name',
      select: { name: true, city: true, country: true },
    }),
  ])

  const rows: ProgramRow[] = programs.docs.map((p) => ({
    id: p.id,
    program: p.program,
    ...programUniversity(p),
    destination: typeof p.destination === 'object' && p.destination ? p.destination.name : null,
    level: p.level,
    field: p.field,
    durationMonths: p.durationMonths ?? null,
    tuitionUsd: p.tuitionUsd ?? null,
    intakes: p.intakes ?? [],
    minCgpa: p.requirements?.minCgpa ?? null,
    ielts: p.requirements?.ielts ?? null,
    pte: p.requirements?.pte ?? null,
    moiAccepted: Boolean(p.requirements?.moiAccepted),
    applyUrl: p.applyUrl ?? '',
    active: p.active ?? true,
    updatedAt: p.updatedAt,
    createdAt: p.createdAt,
  }))

  return (
    <ProgramsTable
      rows={rows}
      access={access}
      canUseAdmin={ctx.canAccessAdmin}
      options={{
        destinations: destinations.docs.map((d) => ({ value: String(d.id), label: d.name })),
        universities: universities.docs.map((u) => ({
          value: String(u.id),
          label: u.name,
          city: u.city || '',
          destination: String(typeof u.country === 'object' ? u.country.id : u.country),
        })),
        levels: programLevels,
        fields: programFields,
        intakes: intakeMonths,
      }}
    />
  )
}
