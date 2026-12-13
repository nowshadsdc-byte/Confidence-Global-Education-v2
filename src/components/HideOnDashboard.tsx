'use client'

import { usePathname } from 'next/navigation'
import React from 'react'

/** Hides the public site chrome (header, footer, admin bar) on /dashboard/* staff pages. */
export function HideOnDashboard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  if (pathname === '/dashboard' || pathname?.startsWith('/dashboard/')) return null
  return <>{children}</>
}
