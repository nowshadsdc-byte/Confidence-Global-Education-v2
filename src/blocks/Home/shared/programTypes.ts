import type { HomeDestinationBase } from './types'

/** A program with its labels resolved, as shown on the program details page. */
export type ProgramView = {
  id: number
  program: string
  university: string
  /** Page of the university (`/universities/<slug>`); empty when unknown. */
  universitySlug: string
  city: string
  level: string
  field: string
  months: number
  tuitionUsd: number
  intakes: string[]
  minCgpa: number | null
  ielts: number | null
  pte: number | null
  moi: boolean
  applyUrl: string
  destination: HomeDestinationBase | null
}

/** Context that page templates pass to their sections (e.g. the program being shown). */
export type SectionContext = {
  program?: ProgramView | null
}

/** One option of the program picker in the enquiry form, grouped by destination. */
export type ProgramOptionGroup = { group: string; options: string[] }

const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** Program details URL, e.g. /programs/12-msc-computer-science */
export const programURL = (id: number | string, name: string) => {
  const slug = slugify(name)
  return `/programs/${id}${slug ? `-${slug}` : ''}`
}

/** The text used for a program in the enquiry form, e.g. "MBA — Sample University 1, Boston, United States". */
export const programOptionLabel = (p: {
  program: string
  university: string
  city?: string
  country?: string
}) => `${p.program} — ${[p.university, p.city, p.country].filter(Boolean).join(', ')}`

export const usd = (n: number) => '$' + Math.round(n).toLocaleString('en-US')

export const duration = (m: number) =>
  m && m % 12 === 0 ? `${m / 12} ${m === 12 ? 'year' : 'years'}` : `${m} months`
