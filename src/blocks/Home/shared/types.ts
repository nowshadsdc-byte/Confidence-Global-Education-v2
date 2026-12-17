/** The destination data the home page sections need (plain, serialisable). */
export type HomeDestinationBase = {
  id: number | string
  name: string
  slug: string
  region: string
  capital: string
  language: string
  cardDescription: string
  photoURL: string | null
  flagURL: string | null
  flagSvg: string
  mapName: string
  lon: number | null
  lat: number | null
  /** [west, south, east, north] */
  bounds: [number, number, number, number] | null
  colorStart: string
  colorEnd: string
}

export type HomeDestination = HomeDestinationBase & {
  universityCount: number
  offerCount: number
}

export const destinationURL = (slug: string) => `/destinations/${slug}`
