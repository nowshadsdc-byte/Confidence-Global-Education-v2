import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import React from 'react'

import { getStaffContext } from '@/utilities/getStaffContext'

import { NoAccess } from '../_records/NoAccess'
import { type LeadRow, LeadsTable } from './LeadsTable'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Leads — Staff Dashboard',
  robots: { index: false, follow: false, nocache: true },
}

/** Every website form submission, newest first. */
export default async function LeadsPage() {
  const ctx = await getStaffContext()
  if (!ctx) redirect('/dashboard/staff-login')
  const access = ctx.access('form-submissions')
  if (!access.read) return <NoAccess what="leads" />

  const { docs } = await ctx.payload.find({
    collection: 'form-submissions',
    depth: 1,
    limit: 5000,
    sort: '-createdAt',
    user: ctx.user,
    overrideAccess: false,
    populate: { forms: { title: true, fields: true } },
  })

  const rows: LeadRow[] = docs.map((s) => {
    const form = typeof s.form === 'object' ? s.form : null
    // Field name → label, from the form's own field definitions.
    const labels = new Map<string, string>()
    for (const f of form?.fields ?? []) {
      if ('name' in f && f.name) labels.set(f.name, ('label' in f && f.label) || f.name)
    }
    return {
      id: s.id,
      formId: form?.id ?? (typeof s.form === 'number' ? s.form : null),
      formTitle: form?.title ?? 'Deleted form',
      createdAt: s.createdAt,
      fields: (s.submissionData ?? []).map((d) => ({
        name: d.field,
        label: labels.get(d.field) ?? d.field,
        value: d.value ?? '',
      })),
    }
  })

  return <LeadsTable rows={rows} access={access} canUseAdmin={ctx.canAccessAdmin} />
}
