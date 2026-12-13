import type { CollectionConfig } from 'payload'

/**
 * Roles. A role has many permissions; a permission belongs to many roles.
 * Access control is applied by the RBAC plugin (src/rbac/plugin.ts):
 * `roles.read`, `roles.create`, `roles.update`, `roles.delete`.
 * Managed from Admin → Role Permission.
 */
export const Roles: CollectionConfig = {
  slug: 'roles',
  labels: { singular: 'Role', plural: 'Roles' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'description'],
    group: false, // reached from the "Role Permission" page under Website Settings
    description: 'Tick the permissions this role should have. Users get roles on their profile or on the Role Permission page.',
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data && !data.slug && typeof data.name === 'string') {
          data.slug = data.name
            .toLowerCase()
            .replace(/\(.*?\)/g, '')
            .trim()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Machine name, made from the name if left empty. "super-admin" always has full access.',
      },
    },
    { name: 'description', type: 'textarea' },
    {
      name: 'permissions',
      type: 'relationship',
      relationTo: 'permissions',
      hasMany: true,
      admin: {
        components: {
          Field: '@/rbac/admin/PermissionsField#PermissionsField',
        },
      },
    },
    {
      name: 'users',
      type: 'join',
      collection: 'users',
      on: 'roles',
      admin: {
        allowCreate: false,
        defaultColumns: ['name', 'email'],
        description: 'Users who have this role.',
      },
    },
  ],
  timestamps: true,
}
