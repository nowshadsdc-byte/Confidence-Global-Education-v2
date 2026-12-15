'use client'

import { ChevronDown, Download, FileSpreadsheet, FileText, Upload } from 'lucide-react'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import { toast } from 'sonner'

import { BulkImportPanel } from '@/bulk/client/BulkImportPanel'
import { useBulkImport } from '@/bulk/client/useBulkImport'
import type { BulkCollection } from '@/bulk/types'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { CollectionAccess } from '@/utilities/getStaffContext'

/** "Bulk CSV" menu of a dashboard table: download with data, blank template, bulk upload. */
export function BulkImportButton({
  slug,
  plural,
  access,
}: {
  slug: BulkCollection
  plural: string
  access: CollectionAccess
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const state = useBulkImport(slug, '/api', open)
  const canImport = access.create || access.update

  const close = () => {
    if (state.importing) return
    const r = state.step === 'done' ? state.result : null
    setOpen(false)
    state.reset()
    if (r) {
      if (r.created + r.updated) toast.success(`${r.created} added, ${r.updated} updated`)
      router.refresh()
    }
  }

  if (!access.read) return null

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline">
            <FileSpreadsheet /> Bulk CSV <ChevronDown className="opacity-60" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuLabel>{plural} as CSV</DropdownMenuLabel>
          <DropdownMenuItem asChild>
            <a href={state.exportUrl} download>
              <Download /> Download CSV (with data)
            </a>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <a href={state.templateUrl} download>
              <FileText /> Blank template
            </a>
          </DropdownMenuItem>
          {canImport && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => setOpen(true)}>
                <Upload /> Bulk upload…
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={open} onOpenChange={(o) => (o ? setOpen(true) : close())}>
        <DialogContent
          className="max-h-[92svh] overflow-y-auto sm:max-w-4xl"
          onInteractOutside={(e) => state.importing && e.preventDefault()}
        >
          <DialogHeader>
            <DialogTitle>Bulk upload — {plural}</DialogTitle>
            <DialogDescription>Add and update many records at once from a CSV file.</DialogDescription>
          </DialogHeader>
          {open && <BulkImportPanel state={state} theme="app" onClose={close} />}
        </DialogContent>
      </Dialog>
    </>
  )
}
