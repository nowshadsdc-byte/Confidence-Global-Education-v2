import configPromise from '@payload-config'
import { getPayload, type Where } from 'payload'

import { MONTHS, type DestinationProgram } from '@/app/(frontend)/destinations/[slug]/types'
import { programFields, programLevels } from '@/collections/Programs'
import { programUniversity } from '@/collections/Universities/programUniversity'
import type { Media, University } from '@/payload-types'

import type { UniversityCard } from './shared'

export { type UniversityCard, universityURL } from './shared'

export const mediaURL = (value: unknown, size?: 'thumbnail' | 'medium' | 'large'): string | null => {
  if (!value || typeof value !== 'object') return null
  const m = value as Media
  return (size && m.sizes?.[size]?.url) || m.url || null
}

/** Active programs matching `where`, with labels resolved, cheapest first. */
export async function getPrograms(where: Where): Promise<DestinationProgram[]> {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'programs',
    depth: 1,
    limit: 1000,
    pagination: false,
    sort: 'tuitionUsd',
    where: { and: [where, { active: { not_equals: false } }] },
  })

  return docs.map((p) => {
    const levelIndex = programLevels.findIndex((o) => o.value === p.level)
    return {
      id: p.id,
      program: p.program,
      ...programUniversity(p),
      universityId: typeof p.university === 'object' ? p.university.id : p.university,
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

/** Converts a university and its programs into a list card. */
export const toUniversityCard = (u: University, programs: DestinationProgram[]): UniversityCard => {
  const own = programs.filter((p) => p.universityId === u.id)
  const fees = own.map((p) => p.tuitionUsd).filter((n) => n > 0)
  return {
    id: u.id,
    slug: u.slug,
    name: u.name,
    abbreviation: u.abbreviation || '',
    city: u.city || '',
    logoURL: mediaURL(u.logo, 'thumbnail'),
    presentOffer: u.presentOffer || '',
    featured: Boolean(u.featuredOffer),
    programs: own.length,
    fromUsd: fees.length ? Math.min(...fees) : null,
    levels: Array.from(new Map(own.map((p) => [p.level, p.levelRank])))
      .sort((a, b) => a[1] - b[1])
      .map(([label]) => label),
  }
}

/** The universities of a destination: featured offers first, then by name. */
export async function getDestinationUniversities(
  destinationID: number,
  programs: DestinationProgram[],
): Promise<UniversityCard[]> {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'universities',
    depth: 1,
    limit: 1000,
    pagination: false,
    sort: 'name',
    where: { country: { equals: destinationID } },
    populate: { media: { url: true, filename: true, sizes: { thumbnail: { url: true, filename: true } } } },
  })
  return docs
    .map((u) => toUniversityCard(u, programs))
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name))
}

/** The YouTube video ID of a link (watch, youtu.be, embed or shorts), or null. */
export function youtubeID(url?: string | null): string | null {
  if (!url) return null
  try {
    const u = new URL(url)
    const host = u.hostname.replace(/^www\.|^m\./, '')
    let id: string | null = null
    if (host === 'youtu.be') id = u.pathname.slice(1)
    else if (u.searchParams.get('v')) id = u.searchParams.get('v')
    else {
      const m = u.pathname.match(/^\/(embed|shorts|live)\/([^/?#]+)/)
      id = m ? m[2]! : null
    }
    return id && /^[\w-]{6,20}$/.test(id) ? id : null
  } catch {
    return null
  }
}
