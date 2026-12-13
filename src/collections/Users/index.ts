import type { CollectionConfig } from 'payload'
import { APIError } from 'payload'

import { getUserPermissions } from '@/rbac/getUserPermissions'

export const Users: CollectionConfig = {
  slug: 'users',
  // Access is set by the RBAC plugin (src/rbac/plugin.ts) from the user's roles:
  // users.read / create / update / delete. Everyone can read and update their own
  // profile. Only Super Admin and Administrator can open /admin.
  admin: {
    defaultColumns: ['name', 'email', 'roles', 'active'],
    useAsTitle: 'name',
  },
  auth: true,
  hooks: {
    // Deactivated accounts cannot log in (an admin can reactivate them).
    beforeLogin: [
      ({ user }) => {
        if (user?.active === false) {
          throw new APIError('This account has been deactivated. Contact an administrator.', 403, null, true)
        }
        return user
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
    },
    {
      name: 'roles',
      type: 'relationship',
      relationTo: 'roles',
      hasMany: true,
      saveToJWT: false,
      admin: {
        position: 'sidebar',
        description: 'A user can have one or more roles.',
      },
      access: {
        create: async ({ req }) => (await getUserPermissions(req)).can('users.assignRoles'),
        update: async ({ req }) => (await getUserPermissions(req)).can('users.assignRoles'),
      },
    },
    {
      name: 'avatar',
      type: 'upload',
      relationTo: 'media',
      label: 'Profile photo',
      admin: { position: 'sidebar' },
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
      label: 'Account active',
      admin: {
        position: 'sidebar',
        description: 'Untick to deactivate the account. Deactivated users cannot log in.',
      },
      access: {
        // Only admins (users.update) change this here; users deactivate themselves
        // from Dashboard → Account, which confirms their password first.
        create: async ({ req }) => (await getUserPermissions(req)).can('users.update'),
        update: async ({ req }) => (await getUserPermissions(req)).can('users.update'),
      },
    },
    {
      name: 'deactivatedAt',
      type: 'date',
      admin: {
        position: 'sidebar',
        readOnly: true,
        condition: (data) => data?.active === false,
      },
      access: {
        update: () => false,
        create: () => false,
      },
    },
  ],
  timestamps: true,
}
