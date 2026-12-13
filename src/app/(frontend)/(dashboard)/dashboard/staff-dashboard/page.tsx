import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getStaffUser } from '@/utilities/getStaffUser'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Staff Dashboard — Confidence Global Education',
  robots: { index: false, follow: false, nocache: true },
}

export default async function StaffDashboardPage() {
  const user = await getStaffUser()
  if (!user) redirect('/dashboard/staff-login')

  return (
    <div>
      <h1 className="text-2xl font-semibold">Welcome, {(user.name || user.email).split(' ')[0]}</h1>
      <p className="text-sm text-muted-foreground">
        This is a demo dashboard. Sections will be added one by one.
      </p>
    </div>
  )
}
