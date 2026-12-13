import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import React from 'react'

import { getAvatarURL } from '@/utilities/getAvatarURL'
import { getStaffUser } from '@/utilities/getStaffUser'

import { AccountForms } from './AccountForms'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Account — Staff Dashboard',
  robots: { index: false, follow: false, nocache: true },
}

export default async function AccountPage() {
  const user = await getStaffUser()
  if (!user) redirect('/dashboard/staff-login')

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 py-2">
      <div>
        <h1 className="text-2xl font-semibold">Account</h1>
        <p className="text-sm text-muted-foreground">
          Manage your profile photo, name and password, or deactivate your account.
        </p>
      </div>
      <AccountForms
        user={{
          name: user.name || '',
          email: user.email,
          avatarURL: await getAvatarURL(user),
        }}
      />
    </div>
  )
}
