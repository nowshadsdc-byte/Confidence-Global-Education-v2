import type {
  Access,
  CollectionBeforeChangeHook,
  CollectionBeforeDeleteHook,
  CollectionConfig,
  Config,
  GlobalConfig,
  Plugin,
  Where,
} from 'payload'
import { APIError } from 'payload'

import {
  ADMIN_PANEL_ROLES,
  isInternalCollection,
  OWNER_FIELD,
  PUBLIC_CREATE,
  PUBLIC_READ,
  SUPER_ADMIN_ROLE,
} from './definitions'
import { getUserPermissions } from './getUserPermissions'
import { syncRBAC } from './seed'

const PUBLISHED: Where = { _status: { equals: 'published' } }

const isPublishing = (data: unknown) =>
  Boolean(data && typeof data === 'object' && (data as { _status?: unknown })._status === 'published')

/* ------------------------------ collections ------------------------------ */

function collectionAccess(collection: CollectionConfig): CollectionConfig['access'] {
  const slug = collection.slug
  const drafts = Boolean(
    collection.versions && typeof collection.versions === 'object' && collection.versions.drafts,
  )
  const ownerField = OWNER_FIELD[slug]
  const isUsers = slug === 'users'

  const own = (userId: number | string): Where =>
    isUsers ? { id: { equals: userId } } : { [ownerField!]: { in: [userId] } }

  const publicRead = (): boolean | Where => {
    const rule = PUBLIC_READ[slug]
    if (rule === 'all') return true
    if (rule === 'published' && drafts) return PUBLISHED
    return false
  }

  const read: Access = async ({ req }) => {
    const p = await getUserPermissions(req)
    if (p.can(`${slug}.read`)) return true
    const pub = publicRead()
    if (req.user && (isUsers || (ownerField && (p.can(`${slug}.updateOwn`) || p.can(`${slug}.deleteOwn`))))) {
      if (pub === true) return true
      return pub ? { or: [pub, own(req.user.id)] } : own(req.user.id)
    }
    return pub
  }

  const create: Access = async ({ req, data }) => {
    if (PUBLIC_CREATE.includes(slug)) return true
    const p = await getUserPermissions(req)
    if (!p.can(`${slug}.create`)) return false
    if (drafts && isPublishing(data) && !p.can(`${slug}.publish`)) return false
    return true
  }

  const update: Access = async ({ req, data }) => {
    const p = await getUserPermissions(req)
    // Payload also calls this with `_status: 'published'` to decide whether to show the Publish button.
    if (drafts && isPublishing(data) && !p.can(`${slug}.publish`)) return false
    if (p.can(`${slug}.update`)) return true
    if (req.user && (isUsers || (ownerField && p.can(`${slug}.updateOwn`)))) return own(req.user.id)
    return false
  }

  const del: Access = async ({ req }) => {
    const p = await getUserPermissions(req)
    if (p.can(`${slug}.delete`)) return true
    if (req.user && ownerField && p.can(`${slug}.deleteOwn`)) return own(req.user.id)
    return false
  }

  const readVersions: Access = async (args) => {
    const r = await read(args)
    const u = await update(args)
    if (r === true || u === true) return true
    if (!r && !u) return false
    return { or: [r, u].filter((x): x is Where => Boolean(x) && typeof x === 'object') }
  }

  const access: CollectionConfig['access'] = {
    ...collection.access,
    read,
    create,
    update,
    delete: del,
  }
  if (drafts) access.readVersions = readVersions

  if (collection.auth) {
    // The admin panel is for Super Admin and Administrator only (fixed by role).
    access.admin = async ({ req }) => (await getUserPermissions(req)).canAccessAdmin
    access.unlock = async ({ req }) => (await getUserPermissions(req)).can(`${slug}.update`)
  }

  return access
}

/** Users who may only edit their own posts are always kept as an author of them. */
const keepOwnerHook =
  (slug: string, ownerField: string): CollectionBeforeChangeHook =>
  async ({ data, req }) => {
    if (!req.user || req.user.collection !== 'users') return data
    const p = await getUserPermissions(req)
    if (p.can(`${slug}.update`)) return data
    const current = Array.isArray(data[ownerField]) ? data[ownerField] : []
    const ids = current.map((v: unknown) => (v && typeof v === 'object' ? (v as { id: unknown }).id : v))
    if (!ids.includes(req.user.id)) data[ownerField] = [...ids, req.user.id]
    return data
  }

/* --------------------------------- users --------------------------------- */

const roleIds = (v: unknown): (number | string)[] =>
  Array.isArray(v)
    ? v
        .map((r) => (r && typeof r === 'object' ? (r as { id: number | string }).id : r))
        .filter((x): x is number | string => x != null)
    : []

/**
 * Guards role changes on users:
 * - only Super Admins may give or remove the Super Admin role
 * - the last Super Admin cannot lose that role
 * - the very first user automatically becomes Super Admin
 */
const guardUserRoles: CollectionBeforeChangeHook = async ({ data, originalDoc, operation, req }) => {
  const superRole = await req.payload.find({
    collection: 'roles',
    where: { slug: { equals: SUPER_ADMIN_ROLE } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    req,
  })
  const superId = superRole.docs[0]?.id

  if (operation === 'create') {
    const { totalDocs } = await req.payload.count({ collection: 'users', overrideAccess: true, req })
    if (totalDocs === 0 && superId != null) {
      data.roles = [...new Set([...roleIds(data.roles), superId])]
      return data
    }
  }

  if (!('roles' in data) || superId == null) return data

  const before = roleIds(originalDoc?.roles).includes(superId)
  const after = roleIds(data.roles).includes(superId)
  if (before === after) return data

  // System operations (seed, scripts) have no user and are trusted.
  if (req.user) {
    const p = await getUserPermissions(req)
    if (!p.isSuperAdmin) {
      throw new APIError('Only a Super Admin can give or remove the Super Admin role.', 403, null, true)
    }
  }

  if (before && !after) {
    const { totalDocs } = await req.payload.count({
      collection: 'users',
      where: { roles: { in: [superId] } },
      overrideAccess: true,
      req,
    })
    if (totalDocs <= 1) {
      throw new APIError('This is the last Super Admin. Give another user Super Admin first.', 400, null, true)
    }
  }
  return data
}

/* --------------------------------- roles --------------------------------- */

const protectSuperRoleDelete: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const role = await req.payload.findByID({ collection: 'roles', id, depth: 0, overrideAccess: true, req })
  if (role && ADMIN_PANEL_ROLES.includes(role.slug)) {
    throw new APIError(`The ${role.name} role cannot be deleted.`, 400, null, true)
  }
}

const protectSuperRoleSlug: CollectionBeforeChangeHook = ({ data, originalDoc, operation }) => {
  if (
    operation === 'update' &&
    ADMIN_PANEL_ROLES.includes(originalDoc?.slug) &&
    data.slug &&
    data.slug !== originalDoc.slug
  ) {
    throw new APIError(`The ${originalDoc.name} role’s slug cannot be changed.`, 400, null, true)
  }
  return data
}

/* -------------------------------- globals -------------------------------- */

function globalAccess(global: GlobalConfig): GlobalConfig['access'] {
  const canUpdate: Access = async ({ req }) => (await getUserPermissions(req)).can(`${global.slug}.update`)
  return {
    ...global.access,
    read: global.access?.read ?? (() => true),
    update: canUpdate,
    readVersions: canUpdate,
  }
}

/* --------------------------------- plugin -------------------------------- */

/**
 * Dynamic RBAC: applies permission-based access control to every collection
 * and global, seeds the default roles/permissions on start, and adds the
 * "Role Permission" admin page. Keep it last in the plugins list so it also
 * covers collections added by other plugins.
 */
export const rbacPlugin =
  (): Plugin =>
  (incoming: Config): Config => {
    const collections = (incoming.collections || []).map((c) => {
      if (isInternalCollection(c.slug)) return c
      const hooks = { ...c.hooks }
      const ownerField = OWNER_FIELD[c.slug]
      if (ownerField) hooks.beforeChange = [keepOwnerHook(c.slug, ownerField), ...(hooks.beforeChange || [])]
      if (c.slug === 'users') hooks.beforeChange = [guardUserRoles, ...(hooks.beforeChange || [])]
      if (c.slug === 'roles') {
        hooks.beforeChange = [protectSuperRoleSlug, ...(hooks.beforeChange || [])]
        hooks.beforeDelete = [protectSuperRoleDelete, ...(hooks.beforeDelete || [])]
      }
      return { ...c, access: collectionAccess(c), hooks }
    })

    const globals = (incoming.globals || []).map((g) => ({ ...g, access: globalAccess(g) }))

    const admin = incoming.admin || {}
    const components = admin.components || {}

    return {
      ...incoming,
      collections,
      globals,
      admin: {
        ...admin,
        components: {
          ...components,
          afterNavLinks: [
            ...(components.afterNavLinks || []),
            '@/rbac/admin/RolePermissionNavLink#RolePermissionNavLink',
          ],
          views: {
            ...components.views,
            rolePermission: {
              Component: '@/rbac/admin/RolePermissionView#RolePermissionView',
              path: '/role-permission',
              meta: { title: 'Role Permission' },
            },
          },
        },
      },
      onInit: async (payload) => {
        if (incoming.onInit) await incoming.onInit(payload)
        await syncRBAC(payload)
      },
    }
  }
