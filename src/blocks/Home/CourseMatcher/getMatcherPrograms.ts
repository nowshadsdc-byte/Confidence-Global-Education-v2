import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { DestinationProgram } from '@/app/(frontend)/destinations/[slug]/types'
import { MONTHS } from '@/app/(frontend)/destinations/[slug]/types'
import { programFields, programLevels } from '@/collections/Programs'
import { programUniversity } from '@/collections/Universities/programUniversity'

/** Every active program of an active destination, with labels resolved for the course matcher. */
export async function getMatcherPrograms(): Promise<DestinationProgram[]> {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'programs',
    depth: 1,
    limit: 5000,
    pagination: false,
    sort: 'tuitionUsd',
    where: {
      and: [{ active: { not_equals: false } }, { 'destination.active': { equals: true } }],
    },
  })

  return docs.map((p) => {
    const levelIndex = programLevels.findIndex((o) => o.value === p.level)
    return {
      id: p.id,
      program: p.program,
      ...programUniversity(p),
      country: typeof p.destination === 'object' && p.destination ? p.destination.name : '',
      level: programLevels[levelIndex]?.label || p.level,
      levelRank: levelIndex,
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
    }
  })
}
