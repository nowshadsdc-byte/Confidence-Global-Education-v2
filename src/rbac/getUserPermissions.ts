import type { PayloadRequest } from 'payload'

import { ADMIN_PANEL_ROLES, SUPER_ADMIN_ROLE } from './definitions'

export type UserPermissions = {
  isSuperAdmin: boolean
  /** Only Super Admin and Administrator may open /admin. */
  canAccessAdmin: boolean
  roleSlugs: string[]
  keys: Set<string>
  can: (key: string) => boolean
}

const make = (isSuperAdmin: boolean, roleSlugs: string[], keys: Set<string>): UserPermissions => ({
  isSuperAdmin,
  canAccessAdmin: roleSlugs.some((slug) => ADMIN_PANEL_ROLES.includes(slug)),
  roleSlugs,
  keys,
  can: (key) => isSuperAdmin || keys.has(key),
})

export const NO_PERMISSIONS = make(false, [], new Set())

type IdOrDoc = number | string | { id: number | string } | null | undefined
const idOf = (v: IdOrDoc) => (v && typeof v === 'object' ? v.id : v)

/** One lookup per request: access functions for every collection share it. */
const cache = new WeakMap<object, { userId: unknown; result: Promise<UserPermissions> }>()

/**
 * Resolves the permission keys of `req.user` from its roles (read from the DB,
 * so changes made in the admin apply on the next request).
 */
export function getUserPermissions(req: PayloadRequest): Promise<UserPermissions> {
  const user = req.user as {
    id: number | string
    collection?: string
    roles?: IdOrDoc[]
    active?: boolean | null
  } | null
  if (!user || user.collection !== 'users') return Promise.resolve(NO_PERMISSIONS)
  // Deactivated accounts lose every permission, even with a still-valid session.
  if (user.active === false) return Promise.resolve(NO_PERMISSIONS)

  const hit = cache.get(req)
  if (hit && hit.userId === user.id) return hit.result

  const result = resolve(req, user.roles || [])
  cache.set(req, { userId: user.id, result })
  return result
}

async function resolve(req: PayloadRequest, roles: IdOrDoc[]): Promise<UserPermissions> {
  const roleIds = roles.map(idOf).filter((v): v is number | string => v != null)
  if (!roleIds.length) return NO_PERMISSIONS

  try {
    const { docs } = await req.payload.find({
      collection: 'roles',
      where: { id: { in: roleIds } },
      depth: 1,
      pagination: false,
      overrideAccess: true,
      req,
    })

    const keys = new Set<string>()
    let isSuperAdmin = false
    for (const role of docs) {
      if (role.slug === SUPER_ADMIN_ROLE) isSuperAdmin = true
      for (const p of role.permissions || []) {
        if (p && typeof p === 'object' && p.key) keys.add(p.key)
      }
    }
    return make(
      isSuperAdmin,
      docs.map((r) => r.slug),
      keys,
    )
  } catch (err) {
    req.payload.logger.error({ err, msg: 'RBAC: could not load user roles' })
    return NO_PERMISSIONS
  }
}
