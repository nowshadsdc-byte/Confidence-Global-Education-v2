import configPromise from '@payload-config'
import { headers } from 'next/headers'
import { createLocalReq, getPayload } from 'payload'

import type { User } from '@/payload-types'
import { getUserPermissions, type UserPermissions } from '@/rbac/getUserPermissions'

/** Collections managed from the staff dashboard. */
export const DASHBOARD_COLLECTIONS = [
  'destinations',
  'universities',
  'programs',
  'services',
  'form-submissions',
] as const
export type DashboardCollection = (typeof DASHBOARD_COLLECTIONS)[number]

export type CollectionAccess = { read: boolean; create: boolean; update: boolean; delete: boolean }

/**
 * The signed-in, active staff user with their RBAC permissions, or null.
 * Used by dashboard pages, the sidebar and server actions.
 */
export async function getStaffContext() {
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers: await headers() })
  if (!user || user.collection !== 'users' || (user as User).active === false) return null

  const req = await createLocalReq({ user }, payload)
  const perms: UserPermissions = await getUserPermissions(req)

  const access = (slug: DashboardCollection): CollectionAccess => ({
    read: perms.can(`${slug}.read`),
    create: perms.can(`${slug}.create`),
    update: perms.can(`${slug}.update`),
    delete: perms.can(`${slug}.delete`),
  })

  return {
    payload,
    user: user as User & { collection: 'users' },
    perms,
    access,
    /** Only Super Admin and Administrator may open /admin. */
    canAccessAdmin: perms.canAccessAdmin,
  }
}
