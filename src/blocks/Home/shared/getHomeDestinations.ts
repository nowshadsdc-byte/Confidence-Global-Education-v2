import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Destination, Media } from '@/payload-types'

import type { HomeDestination } from './types'

const mediaURL = (value: unknown): string | null =>
  value && typeof value === 'object' && 'url' in value ? ((value as Media).url ?? null) : null

const num = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : null

/** Converts a Destinations document into the shape used by the site sections. */
export const toHomeDestination = (doc: Destination): HomeDestination => {
  const b = doc.mapBounds
  const bounds = [num(b?.west), num(b?.south), num(b?.east), num(b?.north)]

  return {
    id: doc.id,
    name: doc.name,
    slug: doc.slug || '',
    region: doc.region || '',
    capital: doc.capital || '',
    language: doc.language || '',
    cardDescription: doc.cardDescription || '',
    photoURL: mediaURL(doc.photo),
    flagURL: mediaURL(doc.flagImage),
    flagSvg: doc.flagSvg || '',
    mapName: doc.mapName || doc.name,
    lon: num(doc.longitude),
    lat: num(doc.latitude),
    bounds: bounds.every((v) => v !== null) ? (bounds as HomeDestination['bounds']) : null,
    colorStart: doc.cardColors?.start || '#14163a',
    colorEnd: doc.cardColors?.end || '#5276af',
  }
}

/** Active destinations in display order, shared by all home sections in one request. */
export const getHomeDestinations = cache(async (): Promise<HomeDestination[]> => {
  const payload = await getPayload({ config: configPromise })

  const { docs } = await payload.find({
    collection: 'destinations',
    depth: 1,
    limit: 100,
    pagination: false,
    sort: 'displayOrder',
    where: { active: { equals: true } },
  })

  return docs.map(toHomeDestination)
})
