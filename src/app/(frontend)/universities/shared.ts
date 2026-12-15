/* Safe to import from client components (no Payload / server code). */

/** A university as listed on its destination page. */
export type UniversityCard = {
  id: number
  slug: string
  name: string
  abbreviation: string
  city: string
  logoURL: string | null
  presentOffer: string
  featured: boolean
  programs: number
  /** Lowest yearly tuition of its programs (USD). */
  fromUsd: number | null
  levels: string[]
}

export const universityURL = (slug: string) => `/universities/${slug}`
