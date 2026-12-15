/** A program as shown on a destination page (labels already resolved on the server). */
export type DestinationProgram = {
  id: number | string
  program: string
  university: string
  /** Set on destination and university pages. */
  universityId?: number
  /** Destination name (only set on the Course Match page). */
  country?: string
  city: string
  level: string
  levelRank: number
  field: string
  months: number
  tuitionUsd: number
  intakes: string[]
  minCgpa: number | null
  ielts: number | null
  pte: number | null
  moi: boolean
  applyUrl: string
}

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export const usd = (n: number) => '$' + Math.round(n).toLocaleString('en-US')

export const duration = (m: number) =>
  m && m % 12 === 0 ? `${m / 12} ${m === 12 ? 'year' : 'years'}` : `${m} months`
