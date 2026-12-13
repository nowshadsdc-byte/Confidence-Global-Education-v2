import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import React from 'react'

import { AppSidebar } from '@/components/app-sidebar'
import { DashboardBreadcrumb } from '@/components/DashboardBreadcrumb'
import { Separator } from '@/components/ui/separator'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { getAvatarURL } from '@/utilities/getAvatarURL'
import { Toaster } from '@/components/ui/sonner'
import { DASHBOARD_COLLECTIONS, getStaffContext } from '@/utilities/getStaffContext'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Staff Dashboard — Confidence Global Education',
  robots: { index: false, follow: false, nocache: true },
}

export default async function StaffDashboardPage({ children }: { children: React.ReactNode }) {
  const ctx = await getStaffContext()
  if (!ctx) redirect('/dashboard/staff-login')
  const { user } = ctx
  const canRead: string[] = DASHBOARD_COLLECTIONS.filter((slug) => ctx.access(slug).read)
  if (ctx.canAccessAdmin) canRead.push('admin-panel')

  return (
    <SidebarProvider>
      <AppSidebar
        user={{ name: user.name || 'Staff', email: user.email, avatarURL: await getAvatarURL(user) }}
        canRead={[...canRead]}
      />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
            <DashboardBreadcrumb />
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">{children}</div>
      </SidebarInset>
      <Toaster richColors closeButton position="bottom-right" />
    </SidebarProvider>
  )
}
