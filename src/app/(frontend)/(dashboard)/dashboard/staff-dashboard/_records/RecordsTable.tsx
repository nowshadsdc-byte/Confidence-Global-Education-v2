'use client'

import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  Inbox,
  Layers,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import React, { useMemo, useState, useTransition } from 'react'
import { toast } from 'sonner'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { CollectionAccess } from '@/utilities/getStaffContext'
import { cn } from '@/utilities/ui'

import { deleteRecords, setActive } from './actions'

export type BaseRow = { id: number; active?: boolean | null; updatedAt?: string }

export type Column<T> = {
  key: string
  header: string
  cell: (row: T) => React.ReactNode
  /** Makes the column sortable. */
  sortValue?: (row: T) => string | number | null | undefined
  className?: string
}

export type Stat = { label: string; value: React.ReactNode; hint?: string }

type Props<T extends BaseRow> = {
  slug: string
  singular: string
  plural: string
  description: string
  icon: React.ReactNode
  rows: T[]
  columns: Column<T>[]
  access: CollectionAccess
  /** Show links to the Payload admin panel (Super Admin / Administrator only). */
  canUseAdmin?: boolean
  /** Text used by the search box. */
  searchText: (row: T) => string
  /** Name shown in confirmations and toasts. */
  rowTitle: (row: T) => string
  /** Extra summary cards next to Total / Active / Hidden. */
  extraStats?: Stat[]
  /** The "Add" form, rendered inside a dialog. Call `done()` after a successful save. */
  renderCreateForm?: (done: () => void) => React.ReactNode
  /** The "Edit" form for a row, rendered inside a dialog. Shown to users who may update. */
  renderEditForm?: (row: T, done: () => void) => React.ReactNode
  /** Whether the records have a "Show on website" (`active`) status. Default true. */
  hasStatus?: boolean
  /** Text under the "Add" dialog title. */
  createDescription?: string
  /** Everything about one record, shown in the "View" pop-up. */
  renderDetails?: (row: T) => React.ReactNode
  /** Extra buttons in the header, before "Add" (e.g. the bulk CSV menu). */
  headerActions?: React.ReactNode
}

type StatusFilter = 'all' | 'active' | 'hidden'
const PAGE_SIZES = [10, 25, 50]

export function RecordsTable<T extends BaseRow>({
  slug,
  singular,
  plural,
  description,
  icon,
  rows,
  columns,
  access,
  canUseAdmin = false,
  searchText,
  rowTitle,
  extraStats = [],
  renderCreateForm,
  renderEditForm,
  hasStatus = true,
  createDescription,
  renderDetails,
  headerActions,
}: Props<T>) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [sort, setSort] = useState<{ key: string; dir: 'asc' | 'desc' } | null>(null)
  const [pageSize, setPageSize] = useState(10)
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [confirm, setConfirm] = useState<number[] | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [editing, setEditing] = useState<T | null>(null)
  const [viewingId, setViewingId] = useState<number | null>(null)
  // Looked up by ID so the pop-up shows fresh data after an edit.
  const viewing = viewingId === null ? null : (rows.find((r) => r.id === viewingId) ?? null)
  const canEdit = access.update && Boolean(renderEditForm)
  const [busyIds, setBusyIds] = useState<Set<number>>(new Set())
  const [pending, startTransition] = useTransition()

  const adminBase = `/admin/collections/${slug}`
  const activeCount = rows.filter((r) => r.active !== false).length

  /* ------------------------------ filtering ------------------------------ */
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    let list = rows.filter((r) => {
      if (status === 'active' && r.active === false) return false
      if (status === 'hidden' && r.active !== false) return false
      return !q || searchText(r).toLowerCase().includes(q)
    })
    const col = sort && columns.find((c) => c.key === sort.key)
    if (col?.sortValue) {
      const dir = sort!.dir === 'asc' ? 1 : -1
      list = [...list].sort((a, b) => {
        const va = col.sortValue!(a) ?? ''
        const vb = col.sortValue!(b) ?? ''
        if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir
        return String(va).localeCompare(String(vb), undefined, { numeric: true }) * dir
      })
    }
    return list
  }, [rows, query, status, sort, columns, searchText])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pageCount - 1)
  const pageRows = filtered.slice(safePage * pageSize, safePage * pageSize + pageSize)

  const allOnPageSelected = pageRows.length > 0 && pageRows.every((r) => selected.has(r.id))
  const someOnPageSelected = pageRows.some((r) => selected.has(r.id))

  const toggleSort = (key: string) =>
    setSort((s) =>
      !s || s.key !== key ? { key, dir: 'asc' } : s.dir === 'asc' ? { key, dir: 'desc' } : null,
    )

  const toggleRow = (id: number, on: boolean) =>
    setSelected((s) => {
      const next = new Set(s)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })

  const togglePage = (on: boolean) =>
    setSelected((s) => {
      const next = new Set(s)
      pageRows.forEach((r) => (on ? next.add(r.id) : next.delete(r.id)))
      return next
    })

  /* ------------------------------- actions ------------------------------- */
  const runDelete = (ids: number[]) =>
    startTransition(async () => {
      const res = await deleteRecords(slug, ids)
      setConfirm(null)
      if (res.count) {
        toast.success(
          res.count === 1 ? `${singular} deleted` : `${res.count} ${plural.toLowerCase()} deleted`,
        )
        setSelected((s) => {
          const next = new Set(s)
          ids.forEach((id) => next.delete(id))
          return next
        })
      }
      if (res.error) toast.error(res.error)
      router.refresh()
    })

  const toggleActive = (row: T, active: boolean) => {
    setBusyIds((s) => new Set(s).add(row.id))
    startTransition(async () => {
      const res = await setActive(slug, row.id, active)
      setBusyIds((s) => {
        const next = new Set(s)
        next.delete(row.id)
        return next
      })
      if (res.ok) toast.success(`${rowTitle(row)} is now ${active ? 'visible' : 'hidden'} on the website`)
      else toast.error(res.error)
      router.refresh()
    })
  }

  const confirmTitle =
    confirm?.length === 1
      ? `Delete “${rowTitle(rows.find((r) => r.id === confirm[0]) ?? ({} as T)) || singular}”?`
      : `Delete ${confirm?.length ?? 0} ${plural.toLowerCase()}?`

  const stats: Stat[] = [
    { label: `Total ${plural.toLowerCase()}`, value: rows.length },
    ...(hasStatus
      ? [
          { label: 'Visible on website', value: activeCount },
          { label: 'Hidden', value: rows.length - activeCount },
        ]
      : []),
    ...extraStats,
  ]
  const columnCount = columns.length + (access.delete ? 1 : 0) + (hasStatus ? 1 : 0) + 1

  /* -------------------------------- render ------------------------------- */
  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            {icon}
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{plural}</h1>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {headerActions}
          {canUseAdmin && (
            <Button variant="outline" asChild>
              <a href={adminBase}>
                <ExternalLink /> Admin panel
              </a>
            </Button>
          )}
          {access.create && renderCreateForm && (
            <Button onClick={() => setCreateOpen(true)}>
              <Plus /> Add {singular.toLowerCase()}
            </Button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.slice(0, 4).map((s) => (
          <div key={s.label} className="rounded-xl border bg-card p-4 shadow-xs">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{s.label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{s.value}</p>
            {s.hint && <p className="mt-0.5 text-xs text-muted-foreground">{s.hint}</p>}
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(0)
            }}
            placeholder={`Search ${plural.toLowerCase()}…`}
            className="pl-9"
            aria-label={`Search ${plural}`}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        {hasStatus && (
        <div className="inline-flex rounded-lg border bg-muted/40 p-0.5" role="group" aria-label="Filter by status">
          {(
            [
              ['all', 'All', rows.length],
              ['active', 'Visible', activeCount],
              ['hidden', 'Hidden', rows.length - activeCount],
            ] as [StatusFilter, string, number][]
          ).map(([value, label, n]) => (
            <button
              key={value}
              type="button"
              aria-pressed={status === value}
              onClick={() => {
                setStatus(value)
                setPage(0)
              }}
              className={cn(
                'rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors',
                status === value && 'bg-background text-foreground shadow-xs',
              )}
            >
              {label} <span className="ml-1 tabular-nums opacity-60">{n}</span>
            </button>
          ))}
        </div>
        )}

        {selected.size > 0 && access.delete && (
          <div className="ml-auto flex items-center gap-2 rounded-lg border bg-muted/40 px-2 py-1">
            <span className="text-sm">
              <b className="tabular-nums">{selected.size}</b> selected
            </span>
            <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>
              Clear
            </Button>
            <Button size="sm" variant="destructive" onClick={() => setConfirm([...selected])}>
              <Trash2 /> Delete
            </Button>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border bg-card shadow-xs">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              {access.delete && (
                <TableHead className="w-10">
                  <Checkbox
                    aria-label="Select all on this page"
                    checked={allOnPageSelected ? true : someOnPageSelected ? 'indeterminate' : false}
                    onCheckedChange={(v) => togglePage(v === true)}
                  />
                </TableHead>
              )}
              {columns.map((c) => (
                <TableHead key={c.key} className={c.className}>
                  {c.sortValue ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(c.key)}
                      className="-ml-2 inline-flex items-center gap-1 rounded px-2 py-1 hover:bg-accent"
                    >
                      {c.header}
                      {sort?.key === c.key ? (
                        sort.dir === 'asc' ? (
                          <ArrowUp className="size-3.5" />
                        ) : (
                          <ArrowDown className="size-3.5" />
                        )
                      ) : (
                        <ArrowUpDown className="size-3.5 opacity-40" />
                      )}
                    </button>
                  ) : (
                    c.header
                  )}
                </TableHead>
              ))}
              {hasStatus && <TableHead className="w-32">Status</TableHead>}
              <TableHead className="w-28 text-right">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageRows.map((row) => {
              const isActive = row.active !== false
              return (
                <TableRow key={row.id} data-state={selected.has(row.id) ? 'selected' : undefined}>
                  {access.delete && (
                    <TableCell>
                      <Checkbox
                        aria-label={`Select ${rowTitle(row)}`}
                        checked={selected.has(row.id)}
                        onCheckedChange={(v) => toggleRow(row.id, v === true)}
                      />
                    </TableCell>
                  )}
                  {columns.map((c) => (
                    <TableCell key={c.key} className={c.className}>
                      {c.cell(row)}
                    </TableCell>
                  ))}
                  {hasStatus && (
                  <TableCell>
                    {access.update ? (
                      <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
                        <Switch
                          checked={isActive}
                          disabled={busyIds.has(row.id)}
                          onCheckedChange={(v) => toggleActive(row, v)}
                          aria-label={`Show ${rowTitle(row)} on the website`}
                        />
                        <span className={isActive ? '' : 'text-muted-foreground'}>
                          {isActive ? 'Visible' : 'Hidden'}
                        </span>
                      </label>
                    ) : (
                      <StatusBadge active={isActive} />
                    )}
                  </TableCell>
                  )}
                  <TableCell className="text-right whitespace-nowrap">
                    {renderDetails && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 px-2"
                        onClick={() => setViewingId(row.id)}
                        aria-label={`View ${rowTitle(row)}`}
                      >
                        <Eye /> View
                      </Button>
                    )}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="size-8" aria-label="Row actions">
                          <MoreHorizontal />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuLabel className="truncate">{rowTitle(row)}</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        {renderDetails && (
                          <DropdownMenuItem onSelect={() => setViewingId(row.id)}>
                            <Eye /> View details
                          </DropdownMenuItem>
                        )}
                        {canEdit && (
                          <DropdownMenuItem onSelect={() => setEditing(row)}>
                            <Pencil /> Edit
                          </DropdownMenuItem>
                        )}
                        {canUseAdmin && (
                          <DropdownMenuItem asChild>
                            <a href={`${adminBase}/${row.id}`}>
                              <ExternalLink /> {access.update ? 'Edit all details' : 'View details'}
                            </a>
                          </DropdownMenuItem>
                        )}
                        {(canUseAdmin || canEdit) && access.delete && <DropdownMenuSeparator />}
                        {!renderDetails && !canUseAdmin && !canEdit && !access.delete && (
                          <DropdownMenuItem disabled>No actions available</DropdownMenuItem>
                        )}
                        {access.delete && (
                          <>
                            <DropdownMenuItem variant="destructive" onSelect={() => setConfirm([row.id])}>
                              <Trash2 /> Delete
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )
            })}

            {pageRows.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={columnCount} className="h-48">
                  <div className="flex flex-col items-center justify-center gap-2 text-center">
                    <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                      {rows.length ? <Search className="size-5" /> : <Inbox className="size-5" />}
                    </div>
                    <p className="font-medium">
                      {rows.length ? 'No matching records' : `No ${plural.toLowerCase()} yet`}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {rows.length
                        ? 'Try a different search or filter.'
                        : access.create
                          ? `Add your first ${singular.toLowerCase()} to get started.`
                          : 'Nothing has been added yet.'}
                    </p>
                    {!rows.length && access.create && renderCreateForm && (
                      <Button size="sm" className="mt-2" onClick={() => setCreateOpen(true)}>
                        <Plus /> Add {singular.toLowerCase()}
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <Layers className="size-4" />
          {filtered.length === 0
            ? 'No records'
            : `Showing ${safePage * pageSize + 1}–${Math.min(filtered.length, (safePage + 1) * pageSize)} of ${filtered.length}`}
        </div>
        <div className="flex items-center gap-2">
          <span>Rows</span>
          <select
            className="h-8 rounded-md border bg-background px-2 text-foreground"
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value))
              setPage(0)
            }}
            aria-label="Rows per page"
          >
            {PAGE_SIZES.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          <span className="tabular-nums">
            Page {safePage + 1} / {pageCount}
          </span>
          <Button
            variant="outline"
            size="icon"
            className="size-8"
            disabled={safePage === 0}
            onClick={() => setPage(safePage - 1)}
            aria-label="Previous page"
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="size-8"
            disabled={safePage >= pageCount - 1}
            onClick={() => setPage(safePage + 1)}
            aria-label="Next page"
          >
            <ChevronRight />
          </Button>
        </div>
      </div>

      {/* Create dialog */}
      {renderCreateForm && (
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add {singular.toLowerCase()}</DialogTitle>
              <DialogDescription>
                {createDescription ?? (
                  <>
                    Fill in the main details.
                    {canUseAdmin && ' Photos and advanced fields can be added later in the admin panel.'}
                  </>
                )}
              </DialogDescription>
            </DialogHeader>
            {createOpen &&
              renderCreateForm(() => {
                setCreateOpen(false)
                router.refresh()
              })}
          </DialogContent>
        </Dialog>
      )}

      {/* View (details) dialog */}
      {renderDetails && (
        <Dialog open={viewing !== null} onOpenChange={(o) => !o && setViewingId(null)}>
          <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>{singular} details</DialogTitle>
              <DialogDescription className="sr-only">{viewing ? rowTitle(viewing) : ''}</DialogDescription>
            </DialogHeader>
            {viewing && <div className="grid gap-5">{renderDetails(viewing)}</div>}
            {viewing && (canEdit || canUseAdmin) && (
              <DialogFooter className="border-t pt-4">
                {canUseAdmin && (
                  <Button variant="outline" asChild>
                    <a href={`${adminBase}/${viewing.id}`}>
                      <ExternalLink /> Admin panel
                    </a>
                  </Button>
                )}
                {canEdit && (
                  <Button
                    onClick={() => {
                      setViewingId(null)
                      setEditing(viewing)
                    }}
                  >
                    <Pencil /> Edit
                  </Button>
                )}
              </DialogFooter>
            )}
          </DialogContent>
        </Dialog>
      )}

      {/* Edit dialog */}
      {renderEditForm && (
        <Dialog open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
          <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit {singular.toLowerCase()}</DialogTitle>
              <DialogDescription className="truncate">{editing ? rowTitle(editing) : ''}</DialogDescription>
            </DialogHeader>
            {editing &&
              renderEditForm(editing, () => {
                setEditing(null)
                router.refresh()
              })}
          </DialogContent>
        </Dialog>
      )}

      {/* Delete confirmation */}
      <AlertDialog open={confirm !== null} onOpenChange={(o) => !o && !pending && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirmTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes {confirm?.length === 1 ? 'it' : 'them'} from the website and
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={pending}
              onClick={(e) => {
                e.preventDefault()
                if (confirm) runDelete(confirm)
              }}
            >
              {pending ? 'Deleting…' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export function StatusBadge({ active }: { active: boolean }) {
  return active ? (
    <Badge variant="outline" className="gap-1 border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
      <Eye className="size-3" /> Visible
    </Badge>
  ) : (
    <Badge variant="outline" className="gap-1 text-muted-foreground">
      <EyeOff className="size-3" /> Hidden
    </Badge>
  )
}
