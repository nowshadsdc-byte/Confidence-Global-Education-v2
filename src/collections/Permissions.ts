import type { CollectionConfig } from 'payload'

/**
 * Permissions. Created automatically for every collection and global on start
 * (src/rbac/definitions.ts), so this list is mostly read-only. Extra permission
 * keys can be added here for custom checks in code.
 */
export const Permissions: CollectionConfig = {
  slug: 'permissions',
  labels: { singular: 'Permission', plural: 'Permissions' },
  admin: {
    useAsTitle: 'label',
    defaultColumns: ['label', 'key', 'group'],
    group: false, // reached from the "Role Permission" page under Website Settings
    pagination: { defaultLimit: 100 },
  },
  defaultSort: 'group',
  fields: [
    { name: 'label', type: 'text', required: true },
    {
      name: 'key',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'e.g. posts.publish — used by the access checks in code.' },
    },
    { name: 'group', type: 'text', index: true, admin: { position: 'sidebar' } },
    { name: 'description', type: 'textarea' },
    {
      name: 'roles',
      type: 'join',
      collection: 'roles',
      on: 'permissions',
      admin: { allowCreate: false, description: 'Roles that have this permission.' },
    },
  ],
  timestamps: true,
}
