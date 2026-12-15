import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import { programFields, programLevels } from '@/collections/Programs'
import { programUniversity } from '@/collections/Universities/programUniversity'
import type { Destination, Program } from '@/payload-types'

import { toHomeDestination } from './getHomeDestinations'
import { programOptionLabel, type ProgramOptionGroup, type ProgramView } from './programTypes'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** Converts a Programs document and its destination into a ProgramView. */
export const toProgramView = (p: Program, destinationDoc: Destination | null): ProgramView => {
  const destination = destinationDoc ? toHomeDestination(destinationDoc) : null

  return {
    id: p.id,
    program: p.program,
    ...programUniversity(p),
    universitySlug: (typeof p.university === 'object' && p.university?.slug) || '',
    level: programLevels.find((o) => o.value === p.level)?.label || p.level,
    field: programFields.find((o) => o.value === p.field)?.label || p.field,
    months: p.durationMonths || 0,
    tuitionUsd: p.tuitionUsd || 0,
    intakes: (p.intakes || [])
      .map((m) => m.charAt(0).toUpperCase() + m.slice(1))
      .sort((a, b) => MONTHS.indexOf(a) - MONTHS.indexOf(b)),
    minCgpa: p.requirements?.minCgpa ?? null,
    ielts: p.requirements?.ielts ?? null,
    pte: p.requirements?.pte ?? null,
    moi: Boolean(p.requirements?.moiAccepted),
    applyUrl: p.applyUrl || '',
    destination,
  }
}

/** An active program by ID, or the first active program when no ID is given (for previews). */
export const getProgramView = cache(async (id: number | null): Promise<ProgramView | null> => {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'programs',
    depth: 1,
    limit: 1,
    pagination: false,
    sort: 'id',
    where: {
      and: [
        { active: { not_equals: false } },
        ...(id === null ? [] : [{ id: { equals: id } }]),
      ],
    },
  })
  const doc = docs[0]
  if (!doc) return null

  // Loaded on its own: a populated destination only carries name and slug (defaultPopulate).
  const destinationID = typeof doc.destination === 'object' ? doc.destination.id : doc.destination
  const destination = destinationID
    ? await payload
        .findByID({ collection: 'destinations', id: destinationID, depth: 1 })
        .catch(() => null)
    : null

  // A program of a hidden destination is hidden too.
  if (destination && destination.active === false) return null
  return toProgramView(doc, destination)
})

/** All active programs for the enquiry form, grouped by destination (in display order). */
export const getProgramOptions = cache(async (): Promise<ProgramOptionGroup[]> => {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'programs',
    depth: 1,
    limit: 2000,
    pagination: false,
    sort: 'program',
    where: { active: { not_equals: false } },
    populate: { destinations: { name: true, active: true, displayOrder: true } },
  })

  const groups = new Map<string, { order: number; options: string[] }>()
  docs.forEach((doc) => {
    const d = doc.destination && typeof doc.destination === 'object' ? doc.destination : null
    if (d && d.active === false) return
    const country = d?.name || 'Other'
    const group = groups.get(country) || { order: d?.displayOrder ?? 9999, options: [] }
    group.options.push(
      programOptionLabel({ program: doc.program, ...programUniversity(doc), country: d?.name }),
    )
    groups.set(country, group)
  })

  return Array.from(groups, ([group, g]) => ({ group, order: g.order, options: g.options }))
    .sort((a, b) => a.order - b.order)
    .map(({ group, options }) => ({ group, options }))
})
