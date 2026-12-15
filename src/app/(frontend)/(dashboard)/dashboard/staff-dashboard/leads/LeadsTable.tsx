'use client'

import {
  ArrowDown,
  ArrowUp,
  CalendarClock,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Inbox,
  Mail,
  MessageSquareText,
  MoreHorizontal,
  Phone,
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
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

import { deleteRecords } from '../_records/actions'
import { timeAgo } from '../_records/format'

export type LeadRow = {
  id: number
  formId: number | null
  formTitle: string
  createdAt: string
  fields: { name: string; label: string; value: string }[]
}

type Period = 'all' | 'today' | '7d' | '30d'
const PAGE_SIZES = [10, 25, 50, 100]
const DAY = 24 * 60 * 60 * 1000

/* ------------------------- reading common fields ------------------------- */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^[+()\d][\d\s()+-]{6,}$/

const find = (row: LeadRow, test: RegExp) => row.fields.find((f) => test.test(f.name) && f.value.trim())?.value.trim()

/** Pulls the usual lead details out of any form's fields. */
function summarize(row: LeadRow) {
  const first = find(row, /^first_?name$/i)
  const last = find(row, /^last_?name$/i)
  const name = find(row, /^(full_?name|name|your_?name|student_?name)$/i) || [first, last].filter(Boolean).join(' ') || ''
  const values = row.fields.map((f) => f.value.trim())
  const email = find(row, /e-?mail/i) || values.find((v) => EMAIL_RE.test(v)) || ''
  const phone =
    find(row, /phone|mobile|whats_?app|cell/i) ||
    values.find((v) => PHONE_RE.test(v) && v.replace(/\D/g, '').length >= 7) ||
    ''
  const interest = find(row, /program|destination|course|country|service|interest|subject|level/i) || ''
  const message = find(row, /message|comment|note|detail|query|question/i) || ''
  return { name, email, phone, interest, message }
}

const initials = (s: string) =>
  s
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || '?'

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

/* --------------------------------- CSV --------------------------------- */

function toCSV(rows: LeadRow[]) {
  const extra = [...new Set(rows.flatMap((r) => r.fields.map((f) => f.label)))]
  const header = ['Received', 'Form', 'Name', 'Email', 'Phone', 'Interest', 'Message', ...extra]
  const esc = (v: string) => (/[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)
  const lines = rows.map((r) => {
    const s = summarize(r)
    const byLabel = new Map(r.fields.map((f) => [f.label, f.value]))
    return [new Date(r.createdAt).toISOString(), r.formTitle, s.name, s.email, s.phone, s.interest, s.message, ...extra.map((l) => byLabel.get(l) ?? '')]
      .map((v) => esc(String(v ?? '')))
      .join(',')
  })
  // BOM so Excel opens UTF-8 (e.g. Bangla text) correctly.
  return '﻿' + [header.map(esc).join(','), ...lines].join('\r\n')
}

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

/* ------------------------------- component ------------------------------- */

export function LeadsTable({
  rows,
  access,
  canUseAdmin,
}: {
  rows: LeadRow[]
  access: CollectionAccess
  canUseAdmin: boolean
}) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [period, setPeriod] = useState<Period>('all')
  const [formId, setFormId] = useState('all')
  const [newestFirst, setNewestFirst] = useState(true)
  const [pageSize, setPageSize] = useState(25)
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [confirm, setConfirm] = useState<number[] | null>(null)
  const [openId, setOpenId] = useState<number | null>(null)
  const [pending, startTransition] = useTransition()

  const summaries = useMemo(() => new Map(rows.map((r) => [r.id, summarize(r)])), [rows])
  const forms = useMemo(() => {
    const m = new Map<string, { title: string; count: number }>()
    for (const r of rows) {
      const k = String(r.formId ?? 'none')
      m.set(k, { title: r.formTitle, count: (m.get(k)?.count ?? 0) + 1 })
    }
    return [...m.entries()].sort((a, b) => b[1].count - a[1].count)
  }, [rows])

  // Counted once on the client (avoids server/client clock differences).
  const [now] = useState(() => Date.now())
  const since = (ms: number) => rows.filter((r) => now - new Date(r.createdAt).getTime() < ms).length
  const startOfToday = new Date(now).setHours(0, 0, 0, 0)
  const todayCount = rows.filter((r) => new Date(r.createdAt).getTime() >= startOfToday).length

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const cutoff =
      period === 'today' ? startOfToday : period === '7d' ? now - 7 * DAY : period === '30d' ? now - 30 * DAY : 0
    const list = rows.filter((r) => {
      if (formId !== 'all' && String(r.formId ?? 'none') !== formId) return false
      if (cutoff && new Date(r.createdAt).getTime() < cutoff) return false
      if (!q) return true
      return `${r.formTitle} ${r.fields.map((f) => f.value).join(' ')}`.toLowerCase().includes(q)
    })
    return newestFirst ? list : [...list].reverse()
  }, [rows, query, period, formId, newestFirst, now, startOfToday])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pageCount - 1)
  const pageRows = filtered.slice(safePage * pageSize, (safePage + 1) * pageSize)
  const allOnPage = pageRows.length > 0 && pageRows.every((r) => selected.has(r.id))
  const someOnPage = pageRows.some((r) => selected.has(r.id))
  const open = rows.find((r) => r.id === openId) ?? null

  const resetPage = () => setPage(0)

  const runDelete = (ids: number[]) =>
    startTransition(async () => {
      const res = await deleteRecords('form-submissions', ids)
      setConfirm(null)
      if (res.count) {
        toast.success(res.count === 1 ? 'Lead deleted' : `${res.count} leads deleted`)
        setSelected((s) => new Set([...s].filter((id) => !ids.includes(id))))
        if (openId && ids.includes(openId)) setOpenId(null)
      }
      if (res.error) toast.error(res.error)
      router.refresh()
    })

  const exportCSV = () => {
    const list = selected.size ? filtered.filter((r) => selected.has(r.id)) : filtered
    if (!list.length) return toast.info('Nothing to export.')
    download(`leads-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(list))
    toast.success(`Exported ${list.length} lead${list.length === 1 ? '' : 's'}`)
  }

  const stats = [
    { label: 'Total leads', value: rows.length, icon: Inbox },
    { label: 'Today', value: todayCount, icon: CalendarClock },
    { label: 'Last 7 days', value: since(7 * DAY), icon: CalendarClock },
    { label: 'Forms', value: forms.length, icon: MessageSquareText },
  ]

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Inbox className="size-5" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Leads</h1>
            <p className="text-sm text-muted-foreground">
              Everything submitted through the website’s forms, newest first.
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {canUseAdmin && (
            <Button variant="outline" asChild>
              <a href="/admin/collections/form-submissions">
                <ExternalLink /> Admin panel
              </a>
            </Button>
          )}
          <Button onClick={exportCSV}>
            <Download /> Export CSV{selected.size ? ` (${selected.size})` : ''}
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border bg-card p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{s.label}</p>
              <s.icon className="size-4 text-muted-foreground" />
            </div>
            <p className="mt-1 text-2xl font-semibold tabular-nums" suppressHydrationWarning>
              {s.value}
            </p>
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
              resetPage()
            }}
            placeholder="Search name, email, phone, message…"
            className="pl-9"
            aria-label="Search leads"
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

        <Select
          value={formId}
          onValueChange={(v) => {
            setFormId(v)
            resetPage()
          }}
        >
          <SelectTrigger className="w-full sm:w-56" aria-label="Filter by form">
            <SelectValue placeholder="All forms" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All forms ({rows.length})</SelectItem>
            {forms.map(([id, f]) => (
              <SelectItem key={id} value={id}>
                {f.title} ({f.count})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="inline-flex rounded-lg border bg-muted/40 p-0.5" role="group" aria-label="Filter by date">
          {(
            [
              ['all', 'All time'],
              ['today', 'Today'],
              ['7d', '7 days'],
              ['30d', '30 days'],
            ] as [Period, string][]
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={period === value}
              onClick={() => {
                setPeriod(value)
                resetPage()
              }}
              className={cn(
                'rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors',
                period === value && 'bg-background text-foreground shadow-xs',
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {selected.size > 0 && (
          <div className="ml-auto flex items-center gap-2 rounded-lg border bg-muted/40 px-2 py-1">
            <span className="text-sm">
              <b className="tabular-nums">{selected.size}</b> selected
            </span>
            <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>
              Clear
            </Button>
            {access.delete && (
              <Button size="sm" variant="destructive" onClick={() => setConfirm([...selected])}>
                <Trash2 /> Delete
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border bg-card shadow-xs">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="w-10">
                <Checkbox
                  aria-label="Select all on this page"
                  checked={allOnPage ? true : someOnPage ? 'indeterminate' : false}
                  onCheckedChange={(v) =>
                    setSelected((s) => {
                      const next = new Set(s)
                      pageRows.forEach((r) => (v === true ? next.add(r.id) : next.delete(r.id)))
                      return next
                    })
                  }
                />
              </TableHead>
              <TableHead>Lead</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead className="hidden md:table-cell">Form</TableHead>
              <TableHead className="hidden lg:table-cell">Interest</TableHead>
              <TableHead className="hidden xl:table-cell">Message</TableHead>
              <TableHead>
                <button
                  type="button"
                  onClick={() => setNewestFirst((v) => !v)}
                  className="-ml-2 inline-flex items-center gap-1 rounded px-2 py-1 hover:bg-accent"
                >
                  Received {newestFirst ? <ArrowDown className="size-3.5" /> : <ArrowUp className="size-3.5" />}
                </button>
              </TableHead>
              <TableHead className="w-28 text-right">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageRows.map((r) => {
              const s = summaries.get(r.id)!
              const isNew = now - new Date(r.createdAt).getTime() < DAY
              return (
                <TableRow
                  key={r.id}
                  data-state={selected.has(r.id) ? 'selected' : undefined}
                  className="cursor-pointer"
                  onClick={() => setOpenId(r.id)}
                >
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Checkbox
                      aria-label={`Select lead ${s.name || r.id}`}
                      checked={selected.has(r.id)}
                      onCheckedChange={(v) =>
                        setSelected((set) => {
                          const next = new Set(set)
                          if (v === true) next.add(r.id)
                          else next.delete(r.id)
                          return next
                        })
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                        {initials(s.name || s.email)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 font-medium">
                          <span className="truncate">{s.name || <span className="text-muted-foreground">No name</span>}</span>
                          {isNew && (
                            <Badge className="h-5 bg-emerald-600 px-1.5 text-[10px] text-white" suppressHydrationWarning>
                              NEW
                            </Badge>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground md:hidden">{r.formTitle}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="grid gap-0.5 text-sm">
                      {s.email && (
                        <span className="flex items-center gap-1.5 truncate">
                          <Mail className="size-3.5 shrink-0 text-muted-foreground" /> {s.email}
                        </span>
                      )}
                      {s.phone && s.phone !== s.email && (
                        <span className="flex items-center gap-1.5 tabular-nums">
                          <Phone className="size-3.5 shrink-0 text-muted-foreground" /> {s.phone}
                        </span>
                      )}
                      {!s.email && !s.phone && <span className="text-muted-foreground">—</span>}
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <Badge variant="secondary" className="max-w-44 truncate">
                      {r.formTitle}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden max-w-40 truncate lg:table-cell">
                    {s.interest || <span className="text-muted-foreground">—</span>}
                  </TableCell>
                  <TableCell className="hidden max-w-xs xl:table-cell">
                    <span className="line-clamp-1 text-muted-foreground">{s.message || '—'}</span>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm whitespace-nowrap" suppressHydrationWarning>
                      {timeAgo(r.createdAt)}
                    </div>
                    <div className="text-xs whitespace-nowrap text-muted-foreground" suppressHydrationWarning>
                      {fmtDate(r.createdAt)}
                    </div>
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 px-2"
                      onClick={() => setOpenId(r.id)}
                      aria-label={`View lead ${s.name || r.id}`}
                    >
                      <Eye /> View
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="size-8" aria-label="Lead actions">
                          <MoreHorizontal />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-44">
                        <DropdownMenuItem onSelect={() => setOpenId(r.id)}>
                          <MessageSquareText /> View details
                        </DropdownMenuItem>
                        {s.email && (
                          <DropdownMenuItem asChild>
                            <a href={`mailto:${s.email}`}>
                              <Mail /> Send email
                            </a>
                          </DropdownMenuItem>
                        )}
                        {s.phone && (
                          <DropdownMenuItem asChild>
                            <a href={`tel:${s.phone.replace(/[^\d+]/g, '')}`}>
                              <Phone /> Call
                            </a>
                          </DropdownMenuItem>
                        )}
                        {access.delete && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem variant="destructive" onSelect={() => setConfirm([r.id])}>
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
                <TableCell colSpan={8} className="h-48">
                  <div className="flex flex-col items-center justify-center gap-2 text-center">
                    <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                      {rows.length ? <Search className="size-5" /> : <Inbox className="size-5" />}
                    </div>
                    <p className="font-medium">{rows.length ? 'No matching leads' : 'No leads yet'}</p>
                    <p className="text-sm text-muted-foreground">
                      {rows.length
                        ? 'Try a different search, form or date range.'
                        : 'Submissions from the website forms will appear here.'}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <span>
          {filtered.length === 0
            ? 'No leads'
            : `Showing ${safePage * pageSize + 1}–${Math.min(filtered.length, (safePage + 1) * pageSize)} of ${filtered.length}`}
        </span>
        <div className="flex items-center gap-2">
          <span>Rows</span>
          <select
            className="h-8 rounded-md border bg-background px-2 text-foreground"
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value))
              resetPage()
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
          <Button variant="outline" size="icon" className="size-8" disabled={safePage === 0} onClick={() => setPage(safePage - 1)} aria-label="Previous page">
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

      {/* Detail pop-up */}
      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpenId(null)}>
        <DialogContent className="max-h-[90svh] gap-0 overflow-y-auto p-0 sm:max-w-xl">
          {open && <LeadDetail row={open} summary={summaries.get(open.id)!} canDelete={access.delete} onDelete={() => setConfirm([open.id])} />}
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={confirm !== null} onOpenChange={(o) => !o && !pending && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirm?.length === 1 ? 'Delete this lead?' : `Delete ${confirm?.length ?? 0} leads?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              The submitted information is removed permanently. Export it first if you need a copy.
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

/* ------------------------------ detail sheet ------------------------------ */

function LeadDetail({
  row,
  summary,
  canDelete,
  onDelete,
}: {
  row: LeadRow
  summary: ReturnType<typeof summarize>
  canDelete: boolean
  onDelete: () => void
}) {
  return (
    <>
      <DialogHeader className="border-b p-5 pr-12 text-left">
        <div className="flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
            {initials(summary.name || summary.email)}
          </div>
          <div className="min-w-0">
            <DialogTitle className="truncate">{summary.name || 'Lead'}</DialogTitle>
            <DialogDescription>
              {row.formTitle} · <span suppressHydrationWarning>{fmtDate(row.createdAt)}</span>
            </DialogDescription>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {summary.email && (
            <Button size="sm" asChild>
              <a href={`mailto:${summary.email}`}>
                <Mail /> Email
              </a>
            </Button>
          )}
          {summary.phone && (
            <Button size="sm" variant="outline" asChild>
              <a href={`tel:${summary.phone.replace(/[^\d+]/g, '')}`}>
                <Phone /> Call
              </a>
            </Button>
          )}
          {summary.phone && (
            <Button size="sm" variant="outline" asChild>
              <a href={`https://wa.me/${summary.phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">
                WhatsApp
              </a>
            </Button>
          )}
        </div>
      </DialogHeader>

      <dl className="divide-y px-5">
        {row.fields.map((f, i) => (
          <div key={`${f.name}-${i}`} className="grid gap-1 py-3">
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{f.label}</dt>
            <dd className="group flex items-start justify-between gap-2">
              <span className="text-sm break-words whitespace-pre-wrap">{f.value || '—'}</span>
              {f.value && <CopyButton value={f.value} />}
            </dd>
          </div>
        ))}
        {row.fields.length === 0 && <p className="py-6 text-sm text-muted-foreground">This submission has no fields.</p>}
      </dl>

      {canDelete && (
        <div className="border-t p-4">
          <Button variant="outline" className="w-full text-red-600 hover:text-red-700" onClick={onDelete}>
            <Trash2 /> Delete lead
          </Button>
        </div>
      )}
    </>
  )
}

function CopyButton({ value }: { value: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(value)
        setDone(true)
        setTimeout(() => setDone(false), 1500)
      }}
      className="shrink-0 rounded p-1 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:text-foreground focus-visible:opacity-100"
      aria-label="Copy"
    >
      {done ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
    </button>
  )
}
