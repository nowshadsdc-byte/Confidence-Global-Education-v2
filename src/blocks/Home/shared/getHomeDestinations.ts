import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Destination, Media } from '@/payload-types'

import type { HomeDestination, HomeDestinationBase } from './types'

const mediaURL = (value: unknown): string | null =>
  value && typeof value === 'object' && 'url' in value ? ((value as Media).url ?? null) : null

const num = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : null

/** Converts a Destinations document into the shape used by the site sections. */
export const toHomeDestination = (doc: Destination): HomeDestinationBase => {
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
    bounds: bounds.every((v) => v !== null) ? (bounds as HomeDestinationBase['bounds']) : null,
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

  const destinations = docs.map(toHomeDestination)
  const { docs: universities } = await payload.find({
    collection: 'universities',
    depth: 0,
    limit: 1000,
    pagination: false,
    select: { country: true, presentOffer: true },
  })
  const stats = new Map<string, { universities: number; offers: number }>()
  for (const university of universities) {
    const countryID = typeof university.country === 'object' ? university.country.id : university.country
    const key = String(countryID)
    const current = stats.get(key) || { universities: 0, offers: 0 }
    current.universities += 1
    if (university.presentOffer?.trim()) current.offers += 1
    stats.set(key, current)
  }

  return destinations.map((destination) => ({
    ...destination,
    universityCount: stats.get(String(destination.id))?.universities || 0,
    offerCount: stats.get(String(destination.id))?.offers || 0,
  }))
})
