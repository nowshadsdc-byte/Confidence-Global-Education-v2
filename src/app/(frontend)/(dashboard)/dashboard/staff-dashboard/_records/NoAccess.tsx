import { Lock } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import { Button } from '@/components/ui/button'

/** Shown when the user lacks the read permission for a dashboard section. */
export function NoAccess({ what }: { what: string }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-muted">
        <Lock className="size-6 text-muted-foreground" />
      </div>
      <h1 className="text-xl font-semibold">You don’t have access to {what}</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        Ask a Super Admin to give your role the permission in Admin → Role Permission.
      </p>
      <Button variant="outline" asChild>
        <Link href="/dashboard/staff-dashboard">Back to dashboard</Link>
      </Button>
    </div>
  )
}
