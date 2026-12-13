import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import React from 'react'

import { LoginForm } from '@/components/login-form'
import { getStaffUser } from '@/utilities/getStaffUser'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Staff Login — Confidence Global Education',
  robots: { index: false, follow: false, nocache: true },
}

export default async function StaffLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const { deactivated } = await searchParams
  // Already signed in → go straight to the dashboard.
  if (await getStaffUser()) redirect('/dashboard/staff-dashboard')

  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <Link href="/" className="flex items-center gap-2 font-medium">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="Confidence Global Education"
              className="h-9 w-auto rounded-md bg-white px-1.5 py-0.5"
            />
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <LoginForm
              notice={
                deactivated ? 'Your account has been deactivated and you have been signed out.' : undefined
              }
            />
          </div>
        </div>
      </div>
      <div className="relative hidden flex-col justify-end bg-[#14163a] p-10 text-white lg:flex">
        <p className="text-sm uppercase tracking-[0.12em] text-white/60">Staff area</p>
        <p className="mt-3 max-w-md text-3xl font-semibold leading-tight">
          Manage students, applications and payments in one place.
        </p>
      </div>
    </div>
  )
}
