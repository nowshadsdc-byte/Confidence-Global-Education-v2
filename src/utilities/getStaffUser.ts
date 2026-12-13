import configPromise from '@payload-config'
import { headers } from 'next/headers'
import { getPayload } from 'payload'

import type { User } from '@/payload-types'

/**
 * Returns the signed-in Payload admin user (collection "users") from the
 * `payload-token` cookie, or null. Used by the staff login / dashboard pages.
 */
export async function getStaffUser(): Promise<User | null> {
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers: await headers() })
  if (!user || user.collection !== 'users') return null
  if ((user as User).active === false) return null
  return user as User
}
