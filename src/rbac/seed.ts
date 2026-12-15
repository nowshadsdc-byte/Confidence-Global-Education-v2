import type { Payload, PayloadRequest } from 'payload'

import {
  buildPermissionCatalog,
  DEFAULT_ROLES,
  RETIRED_PERMISSIONS,
  SUPER_ADMIN_ROLE,
} from './definitions'

/**
 * Creates any permission that is missing from the database (one per
 * collection/global action, see definitions.ts). Existing permissions are left
 * untouched. Returns a map of permission key → id.
 */
export async function syncPermissions(payload: Payload, req?: PayloadRequest) {
  const catalog = buildPermissionCatalog(payload.config)
  const existing = await payload.find({
    collection: 'permissions',
    pagination: false,
    depth: 0,
    overrideAccess: true,
    req,
  })
  const byKey = new Map<string, number>(existing.docs.map((d) => [d.key, d.id]))

  // Remove permissions that no longer exist (their links to roles go with them).
  for (const key of RETIRED_PERMISSIONS) {
    const id = byKey.get(key)
    if (id == null) continue
    await payload.delete({ collection: 'permissions', id, overrideAccess: true, req })
    byKey.delete(key)
    payload.logger.info(`RBAC: removed retired permission "${key}"`)
  }

  const added: string[] = []
  for (const def of catalog) {
    if (byKey.has(def.key)) continue
    const doc = await payload.create({
      collection: 'permissions',
      data: { key: def.key, label: def.label, group: def.group, description: def.description },
      overrideAccess: true,
      req,
    })
    byKey.set(def.key, doc.id)
    added.push(def.key)
  }

  if (added.length) await grantNewPermissions(payload, byKey, added, req)
  return byKey
}

/**
 * Gives newly created permissions (e.g. for a new collection) to the existing
 * default roles whose defaults include them, so Super Admin and Administrator
 * get access to new collections without a reset. Other permissions of the
 * roles are left as an admin set them.
 */
async function grantNewPermissions(
  payload: Payload,
  byKey: Map<string, number>,
  added: string[],
  req?: PayloadRequest,
) {
  const allKeys = [...byKey.keys()]

  for (const def of DEFAULT_ROLES) {
    const grant = def.permissions(allKeys).filter((k) => added.includes(k))
    if (!grant.length) continue

    const { docs } = await payload.find({
      collection: 'roles',
      where: { slug: { equals: def.slug } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
      req,
    })
    const role = docs[0]
    if (!role) continue // first start: seedRoles creates the role with everything

    const current = (role.permissions || []).map((p) => (typeof p === 'object' ? p.id : p))
    const ids = grant.map((k) => byKey.get(k)).filter((v): v is number => v != null)
    await payload.update({
      collection: 'roles',
      id: role.id,
      data: { permissions: [...new Set([...current, ...ids])] },
      overrideAccess: true,
      req,
    })
    payload.logger.info(`RBAC: gave ${ids.length} new permission(s) to "${role.name}"`)
  }
}

/**
 * Creates the default roles that do not exist yet (matched by slug) with their
 * default permissions. Roles that already exist keep whatever an admin set.
 * With `reset: true` the default roles get their default permissions back.
 */
export async function seedRoles(
  payload: Payload,
  opts: { reset?: boolean; req?: PayloadRequest } = {},
) {
  const byKey = await syncPermissions(payload, opts.req)
  const allKeys = [...byKey.keys()]
  const roleIds: Record<string, number> = {}

  for (const def of DEFAULT_ROLES) {
    const permissions = def
      .permissions(allKeys)
      .map((k) => byKey.get(k))
      .filter((v): v is number => v != null)

    const found = await payload.find({
      collection: 'roles',
      where: { slug: { equals: def.slug } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
      req: opts.req,
    })

    if (found.docs[0]) {
      roleIds[def.slug] = found.docs[0].id
      if (opts.reset) {
        await payload.update({
          collection: 'roles',
          id: found.docs[0].id,
          data: { name: def.name, description: def.description, permissions },
          overrideAccess: true,
          req: opts.req,
        })
      }
      continue
    }

    const doc = await payload.create({
      collection: 'roles',
      data: { name: def.name, slug: def.slug, description: def.description, permissions },
      overrideAccess: true,
      req: opts.req,
    })
    roleIds[def.slug] = doc.id
  }
  return roleIds
}

/**
 * Runs on every start (onInit):
 * 1. adds permissions for new collections/globals,
 * 2. the first time only (no roles yet): creates the default roles and makes
 *    every existing user a Super Admin, so nobody is locked out of the admin.
 */
export async function syncRBAC(payload: Payload) {
  try {
    const { totalDocs: roleCount } = await payload.count({ collection: 'roles', overrideAccess: true })

    if (roleCount > 0) {
      await syncPermissions(payload)
      return
    }

    payload.logger.info('RBAC: seeding default roles and permissions…')
    const roleIds = await seedRoles(payload)
    const superId = roleIds[SUPER_ADMIN_ROLE]

    const users = await payload.find({
      collection: 'users',
      pagination: false,
      depth: 0,
      overrideAccess: true,
    })
    for (const user of users.docs) {
      if (user.roles && user.roles.length) continue
      await payload.update({
        collection: 'users',
        id: user.id,
        data: { roles: [superId] },
        overrideAccess: true,
      })
    }
    payload.logger.info(
      `RBAC: created ${Object.keys(roleIds).length} roles; ${users.docs.length} existing user(s) set to Super Admin.`,
    )
  } catch (err) {
    payload.logger.error({ err, msg: 'RBAC: could not sync roles and permissions' })
  }
}
