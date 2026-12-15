'use client'

import { usePathname } from 'next/navigation'
import React from 'react'

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'

const BASE = '/dashboard/staff-dashboard'

/** Readable names for dashboard sections; others are title-cased from the URL. */
const LABELS: Record<string, string> = {
  account: 'Account',
  overview: 'Overview',
  destinations: 'Destinations',
  universities: 'Universities',
  programs: 'Programs',
  services: 'Services',
  leads: 'Leads',
}

const label = (segment: string) =>
  LABELS[segment] || segment.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())

export function DashboardBreadcrumb() {
  const pathname = usePathname() || BASE
  const segments = pathname.startsWith(BASE)
    ? pathname.slice(BASE.length).split('/').filter(Boolean)
    : []

  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem className="hidden md:block">
          <BreadcrumbLink href={BASE}>Staff</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator className="hidden md:block" />
        {segments.length === 0 ? (
          <BreadcrumbItem>
            <BreadcrumbPage>Dashboard</BreadcrumbPage>
          </BreadcrumbItem>
        ) : (
          <>
            <BreadcrumbItem className="hidden md:block">
              <BreadcrumbLink href={BASE}>Dashboard</BreadcrumbLink>
            </BreadcrumbItem>
            {segments.map((seg, i) => {
              const href = `${BASE}/${segments.slice(0, i + 1).join('/')}`
              const last = i === segments.length - 1
              return (
                <React.Fragment key={href}>
                  <BreadcrumbSeparator className="hidden md:block" />
                  <BreadcrumbItem>
                    {last ? (
                      <BreadcrumbPage>{label(seg)}</BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink href={href}>{label(seg)}</BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                </React.Fragment>
              )
            })}
          </>
        )}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
