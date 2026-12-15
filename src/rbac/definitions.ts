/**
 * RBAC catalogue: which permissions exist and what the default roles get.
 *
 * Permissions are generated from the Payload config (every collection and
 * global), so a new collection gets its permissions automatically on the next
 * start. Admins then tick them for roles in Admin → Role Permission; no code
 * change is needed.
 *
 * Key format: `<collection|global|area>.<action>`, e.g. `posts.publish`.
 */

export type PermissionDef = {
  key: string
  label: string
  group: string
  description?: string
}

export type RoleDef = {
  name: string
  slug: string
  description: string
  /** Picks this role's permission keys from all known keys. */
  permissions: (allKeys: string[]) => string[]
}

/** The super-admin role always has every permission, including ones added later. */
export const SUPER_ADMIN_ROLE = 'super-admin'
export const ADMINISTRATOR_ROLE = 'administrator'

/**
 * Only these roles can open the Payload admin panel (/admin). This is fixed by
 * role, not a permission, so it cannot be ticked for other roles by mistake.
 * Their slugs cannot be changed and the roles cannot be deleted.
 */
export const ADMIN_PANEL_ROLES = [SUPER_ADMIN_ROLE, ADMINISTRATOR_ROLE]

/** Permissions that no longer exist; removed from the database on start. */
export const RETIRED_PERMISSIONS = ['admin.access']

export const CRUD = ['read', 'create', 'update', 'delete'] as const

/**
 * Collections whose documents belong to users. The value is the relationship
 * field that holds the owner(s). Enables the `updateOwn` / `deleteOwn` permissions.
 */
export const OWNER_FIELD: Record<string, string> = {
  posts: 'authors',
}

/**
 * What visitors (and users without the `<slug>.read` permission) can read.
 * Collections not listed here are private.
 */
export const PUBLIC_READ: Record<string, 'all' | 'published'> = {
  pages: 'published',
  posts: 'published',
  media: 'all',
  categories: 'all',
  destinations: 'all',
  universities: 'all',
  programs: 'all',
  services: 'all',
  forms: 'all',
  redirects: 'all',
  search: 'all',
}

/** Collections anyone may create documents in (e.g. website form submissions). */
export const PUBLIC_CREATE = ['form-submissions']

/** Payload's internal collections are never part of RBAC. */
export const isInternalCollection = (slug: string) => slug.startsWith('payload-')

/** Permissions that are not tied to one collection or global. */
export const EXTRA_PERMISSIONS: PermissionDef[] = [
  {
    key: 'users.assignRoles',
    group: 'Users',
    label: 'Assign roles to users',
    description: 'Can change the roles of a user. Only Super Admins can give or remove Super Admin.',
  },
  { key: 'portal.viewProfile', group: 'Student portal', label: 'View own profile' },
  { key: 'portal.updateProfile', group: 'Student portal', label: 'Update own profile' },
  { key: 'portal.viewCourse', group: 'Student portal', label: 'View own course / program' },
  { key: 'portal.makePayment', group: 'Student portal', label: 'Make payments' },
  { key: 'portal.viewPaymentStatus', group: 'Student portal', label: 'View payment status' },
  { key: 'portal.updateDocuments', group: 'Student portal', label: 'Upload / update documents' },
]

type EntityLike = {
  slug: string
  labels?: { plural?: unknown }
  label?: unknown
  versions?: unknown
}

const text = (v: unknown, fallback: string): string => {
  if (typeof v === 'string') return v
  if (v && typeof v === 'object' && 'en' in v && typeof (v as { en: unknown }).en === 'string') {
    return (v as { en: string }).en
  }
  return fallback
}

const titleCase = (slug: string) =>
  slug.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())

const hasDrafts = (versions: unknown) =>
  Boolean(versions && typeof versions === 'object' && (versions as { drafts?: unknown }).drafts)

/** Builds the full permission list from the (sanitized) Payload config. */
export function buildPermissionCatalog(config: {
  collections: EntityLike[]
  globals: EntityLike[]
}): PermissionDef[] {
  const out: PermissionDef[] = []

  for (const c of config.collections) {
    if (isInternalCollection(c.slug)) continue
    const group = text(c.labels?.plural, titleCase(c.slug))
    for (const action of CRUD) {
      out.push({ key: `${c.slug}.${action}`, group, label: `${titleCase(action)} ${group.toLowerCase()}` })
    }
    if (hasDrafts(c.versions)) {
      out.push({ key: `${c.slug}.publish`, group, label: `Publish ${group.toLowerCase()}` })
    }
    if (OWNER_FIELD[c.slug]) {
      out.push(
        { key: `${c.slug}.updateOwn`, group, label: `Update own ${group.toLowerCase()}` },
        { key: `${c.slug}.deleteOwn`, group, label: `Delete own ${group.toLowerCase()}` },
      )
    }
  }

  for (const g of config.globals) {
    const label = text(g.label, titleCase(g.slug))
    out.push({ key: `${g.slug}.update`, group: 'Site settings', label: `Edit ${label}` })
  }

  out.push(...EXTRA_PERMISSIONS)

  // De-duplicate (EXTRA_PERMISSIONS may share a group with a collection).
  return [...new Map(out.map((p) => [p.key, p])).values()]
}

/* ---------------------------- default roles ---------------------------- */

const pick =
  (...keys: string[]) =>
  (all: string[]) =>
    keys.filter((k) => all.includes(k))

const crudFor = (...slugs: string[]) =>
  slugs.flatMap((s) => [...CRUD.map((a) => `${s}.${a}`), `${s}.publish`])

/** Content that Editors manage. */
const EDITOR_CONTENT = ['pages', 'posts', 'categories', 'media']

/** Things only a Super Admin may change. */
const SUPER_ONLY = [
  'roles.create',
  'roles.update',
  'roles.delete',
  'permissions.create',
  'permissions.update',
  'permissions.delete',
]

const STUDENT_PORTAL = EXTRA_PERMISSIONS.filter((p) => p.key.startsWith('portal.')).map((p) => p.key)

export const DEFAULT_ROLES: RoleDef[] = [
  {
    name: 'Admin (Super Admin)',
    slug: SUPER_ADMIN_ROLE,
    description: 'Upper admin. Full access to the whole website and the admin panel, including roles and permissions.',
    permissions: (all) => all,
  },
  {
    name: 'Administrator',
    slug: ADMINISTRATOR_ROLE,
    description:
      'Full access to the backend and the admin panel: pages, posts, media, programs, forms, settings and user accounts. Cannot change roles or permissions.',
    permissions: (all) => all.filter((k) => !SUPER_ONLY.includes(k)),
  },
  {
    name: 'Editor',
    slug: 'editor',
    description:
      'Creates, edits, publishes and deletes any post or page (including other users’ content) and manages categories and media. Cannot change site settings, users or students.',
    permissions: pick(...crudFor(...EDITOR_CONTENT)),
  },
  {
    name: 'Author',
    slug: 'author',
    description:
      'Writes, edits, publishes and deletes their own posts and uploads media. Cannot edit others’ posts or manage pages or settings.',
    permissions: pick(
      'posts.create',
      'posts.updateOwn',
      'posts.deleteOwn',
      'posts.publish',
      'media.read',
      'media.create',
    ),
  },
  {
    name: 'Contributor',
    slug: 'contributor',
    description:
      'Writes and edits their own draft posts but cannot publish them or upload media. Posts are reviewed and published by an Editor or Administrator.',
    permissions: pick('posts.create', 'posts.updateOwn'),
  },
  {
    name: 'Client',
    slug: 'client',
    description: 'Website client. Can view and update their own profile. No admin panel access.',
    permissions: pick('portal.viewProfile', 'portal.updateProfile'),
  },
  {
    name: 'Student',
    slug: 'student',
    description:
      'Manages their own profile and reads site content, makes payments, checks their course and payment status, and updates documents. No admin panel access.',
    permissions: pick(...STUDENT_PORTAL),
  },
]
