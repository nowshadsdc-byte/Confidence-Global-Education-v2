'use client'

import { NavGroup, useAuth, useConfig } from '@payloadcms/ui'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import React from 'react'

/**
 * "Role Permission" group in the admin sidebar. It is rendered after the nav
 * groups, so it sits right below the Website group (Website Settings).
 */
export const RolePermissionNavLink: React.FC = () => {
  const { permissions } = useAuth()
  const {
    config: {
      routes: { admin },
    },
  } = useConfig()
  const pathname = usePathname()
  const search = useSearchParams()

  const canRoles = Boolean(permissions?.collections?.roles?.read)
  const canUsers = Boolean(permissions?.collections?.users?.update)
  if (!canRoles && !canUsers) return null

  const base = `${admin}/role-permission`
  const tab = pathname === base ? search.get('tab') || 'roles' : null

  const links = [
    canRoles && { tab: 'roles', label: 'Roles & Permissions' },
    canUsers && { tab: 'users', label: 'Assign Roles to Users' },
    canRoles && { tab: 'permissions', label: 'Permission List' },
  ].filter(Boolean) as { tab: string; label: string }[]

  return (
    <NavGroup label="Role Permission">
      {links.map((l) => {
        const active = tab === l.tab
        return (
          <Link
            key={l.tab}
            className="nav__link"
            href={`${base}?tab=${l.tab}`}
            prefetch={false}
            id={`nav-role-permission-${l.tab}`}
          >
            {active && <div className="nav__link-indicator" />}
            <span className="nav__link-label">{l.label}</span>
          </Link>
        )
      })}
    </NavGroup>
  )
}
