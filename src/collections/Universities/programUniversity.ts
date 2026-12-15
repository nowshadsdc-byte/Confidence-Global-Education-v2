import type { Program } from '@/payload-types'

/**
 * The university name and city of a program. The university must be populated
 * (depth ≥ 1); the program's own city wins over the university's city.
 */
export const programUniversity = (p: Pick<Program, 'university' | 'city'>) => {
  const u = p.university && typeof p.university === 'object' ? p.university : null
  return { university: u?.name || '', city: p.city || u?.city || '' }
}
