import type { AdminViewServerProps } from 'payload'

import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import { redirect } from 'next/navigation'
import React from 'react'

import { getUserPermissions } from '../getUserPermissions'
import { RolePermissionClient } from './RolePermissionClient'

/** Admin → Role Permission (/admin/role-permission). */
export async function RolePermissionView({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const { req, locale, permissions, visibleEntities } = initPageResult
  const adminRoute = req.payload.config.routes.admin

  // Custom admin views are not protected automatically.
  if (!req.user) redirect(`${adminRoute}/login?redirect=${encodeURIComponent(`${adminRoute}/role-permission`)}`)

  const p = await getUserPermissions(req)
  const can = {
    readRoles: p.can('roles.read') && p.can('permissions.read'),
    createRoles: p.can('roles.create'),
    editRoles: p.can('roles.update'),
    assignRoles: p.can('users.assignRoles') && p.can('users.read'),
    isSuperAdmin: p.isSuperAdmin,
  }

  const tab = typeof searchParams?.tab === 'string' ? searchParams.tab : 'roles'

  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={req.payload}
      permissions={permissions}
      searchParams={searchParams}
      user={req.user || undefined}
      visibleEntities={visibleEntities}
    >
      <Gutter>
        {can.readRoles || can.assignRoles ? (
          <RolePermissionClient can={can} initialTab={tab} adminRoute={adminRoute} />
        ) : (
          <div className="rbac">
            <h1>Role Permission</h1>
            <p className="rbac__lead">You don’t have permission to manage roles.</p>
          </div>
        )}
      </Gutter>
    </DefaultTemplate>
  )
}
