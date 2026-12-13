import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Media } from '@/payload-types'

export type ServiceView = {
  id: number
  slug: string
  title: string
  summary: string
  description: string
  highlights: string[]
  color: string
  imageURL: string | null
  imageAlt: string
}

/** Active services in display order, read through Payload's Local API. */
export const getServices = cache(async (): Promise<ServiceView[]> => {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'services',
    depth: 1,
    limit: 100,
    pagination: false,
    sort: 'displayOrder',
    where: { active: { not_equals: false } },
  })

  return docs.map((doc) => {
    const image = doc.image && typeof doc.image === 'object' ? (doc.image as Media) : null
    return {
      id: doc.id,
      slug: doc.slug || `service-${doc.id}`,
      title: doc.title,
      summary: doc.summary || '',
      description: doc.description || '',
      highlights: (doc.highlights || []).map((h) => h.label).filter(Boolean),
      color: doc.color || '#5276af',
      imageURL: image?.url || null,
      imageAlt: image?.alt || '',
    }
  })
})
