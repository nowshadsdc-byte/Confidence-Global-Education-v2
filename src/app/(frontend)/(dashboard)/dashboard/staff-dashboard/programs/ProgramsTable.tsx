'use client'

import { BookOpen, Building2, CalendarDays } from 'lucide-react'
import React, { useState } from 'react'

import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { CollectionAccess } from '@/utilities/getStaffContext'
import { cn } from '@/utilities/ui'

import { ActiveSwitch, bool, CreateForm, F, FormSection, num, str } from '../_records/form'
import { usd } from '../_records/format'
import { type Column, RecordsTable } from '../_records/RecordsTable'

type Option = { label: string; value: string }

export type ProgramRow = {
  id: number
  program: string
  university: string
  city: string | null
  destination: string | null
  level: string
  field: string
  durationMonths: number | null
  tuitionUsd: number | null
  intakes: string[]
  active: boolean
  updatedAt: string
}

type Options = { destinations: Option[]; levels: Option[]; fields: Option[]; intakes: Option[] }

const LEVEL_STYLE: Record<string, string> = {
  diploma: 'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300',
  bachelors: 'border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300',
  masters: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300',
  phd: 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300',
}

const labelOf = (list: Option[], v: string) => list.find((o) => o.value === v)?.label ?? v

export function ProgramsTable({
  rows,
  access,
  canUseAdmin,
  options,
}: {
  rows: ProgramRow[]
  access: CollectionAccess
  canUseAdmin?: boolean
  options: Options
}) {
  const columns: Column<ProgramRow>[] = [
    {
      key: 'program',
      header: 'Program',
      sortValue: (r) => r.program,
      cell: (r) => (
        <div className="min-w-48">
          <div className="font-medium">{r.program}</div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Building2 className="size-3" /> {r.university}
            {r.city ? ` · ${r.city}` : ''}
          </div>
        </div>
      ),
    },
    {
      key: 'destination',
      header: 'Destination',
      sortValue: (r) => r.destination,
      cell: (r) => r.destination ?? <span className="text-muted-foreground">—</span>,
    },
    {
      key: 'level',
      header: 'Level',
      sortValue: (r) => options.levels.findIndex((l) => l.value === r.level),
      cell: (r) => (
        <Badge variant="outline" className={LEVEL_STYLE[r.level]}>
          {labelOf(options.levels, r.level)}
        </Badge>
      ),
    },
    {
      key: 'field',
      header: 'Field',
      className: 'hidden lg:table-cell',
      sortValue: (r) => labelOf(options.fields, r.field),
      cell: (r) => <span className="text-muted-foreground">{labelOf(options.fields, r.field)}</span>,
    },
    {
      key: 'tuition',
      header: 'Tuition / yr',
      className: 'text-right',
      sortValue: (r) => r.tuitionUsd ?? -1,
      cell: (r) => <span className="tabular-nums">{usd(r.tuitionUsd)}</span>,
    },
    {
      key: 'intakes',
      header: 'Intakes',
      className: 'hidden xl:table-cell',
      cell: (r) =>
        r.intakes.length ? (
          <div className="flex flex-wrap gap-1">
            {r.intakes.map((m) => (
              <Badge key={m} variant="secondary" className="px-1.5 text-[11px]">
                {labelOf(options.intakes, m)}
              </Badge>
            ))}
          </div>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
  ]

  const destinationsCovered = new Set(rows.map((r) => r.destination).filter(Boolean)).size

  return (
    <RecordsTable
      slug="programs"
      singular="Program"
      plural="Programs"
      description="University programs students can apply to, used by Course Match and program pages."
      icon={<BookOpen className="size-5" />}
      rows={rows}
      columns={columns}
      access={access}
      canUseAdmin={canUseAdmin}
      searchText={(r) => [r.program, r.university, r.city, r.destination, labelOf(options.fields, r.field)].join(' ')}
      rowTitle={(r) => r.program}
      extraStats={[{ label: 'Destinations', value: destinationsCovered, hint: 'with at least one program' }]}
      renderCreateForm={(done) => <ProgramForm options={options} done={done} />}
    />
  )
}

function ProgramForm({ options, done }: { options: Options; done: () => void }) {
  const [destination, setDestination] = useState('')
  const [level, setLevel] = useState('')
  const [field, setField] = useState('')
  const [intakes, setIntakes] = useState<string[]>([])

  return (
    <CreateForm
      slug="programs"
      singular="Program"
      done={done}
      toData={(f) => {
        const program = str(f, 'program')
        const university = str(f, 'university')
        if (!program) return 'Please enter the program name.'
        if (!university) return 'Please enter the university.'
        if (!destination) return 'Please choose a destination.'
        if (!level) return 'Please choose a level.'
        if (!field) return 'Please choose a field of study.'
        return {
          program,
          university,
          destination: Number(destination),
          city: str(f, 'city'),
          level,
          field,
          durationMonths: num(f, 'durationMonths'),
          tuitionUsd: num(f, 'tuitionUsd'),
          intakes,
          applyUrl: str(f, 'applyUrl'),
          requirements: {
            minCgpa: num(f, 'minCgpa'),
            ielts: num(f, 'ielts'),
            pte: num(f, 'pte'),
            moiAccepted: bool(f, 'moiAccepted'),
          },
          active: bool(f, 'active'),
        }
      }}
    >
      <FormSection title="Program">
        <F label="Program name" htmlFor="p-program" required>
          <Input id="p-program" name="program" placeholder="e.g. MSc Computer Science" autoFocus />
        </F>
        <div className="grid gap-4 sm:grid-cols-2">
          <F label="University" htmlFor="p-university" required>
            <Input id="p-university" name="university" placeholder="University of Toronto" />
          </F>
          <F label="City" htmlFor="p-city">
            <Input id="p-city" name="city" placeholder="Toronto" />
          </F>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <F label="Destination" htmlFor="p-destination" required>
            <Select value={destination} onValueChange={setDestination}>
              <SelectTrigger id="p-destination" className="w-full">
                <SelectValue placeholder={options.destinations.length ? 'Choose…' : 'Add a destination first'} />
              </SelectTrigger>
              <SelectContent>
                {options.destinations.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </F>
          <F label="Level" htmlFor="p-level" required>
            <Select value={level} onValueChange={setLevel}>
              <SelectTrigger id="p-level" className="w-full">
                <SelectValue placeholder="Choose…" />
              </SelectTrigger>
              <SelectContent>
                {options.levels.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </F>
          <F label="Field of study" htmlFor="p-field" required>
            <Select value={field} onValueChange={setField}>
              <SelectTrigger id="p-field" className="w-full">
                <SelectValue placeholder="Choose…" />
              </SelectTrigger>
              <SelectContent>
                {options.fields.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </F>
        </div>
      </FormSection>

      <FormSection title="Cost & timing">
        <div className="grid gap-4 sm:grid-cols-2">
          <F label="Tuition per year (USD)" htmlFor="p-tuition">
            <Input id="p-tuition" name="tuitionUsd" type="number" min={0} inputMode="numeric" placeholder="25000" />
          </F>
          <F label="Duration (months)" htmlFor="p-duration">
            <Input id="p-duration" name="durationMonths" type="number" min={0} inputMode="numeric" placeholder="24" />
          </F>
        </div>
        <div className="grid gap-2">
          <span className="flex items-center gap-1.5 text-sm font-medium">
            <CalendarDays className="size-4" /> Intakes
          </span>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Intake months">
            {options.intakes.map((o) => {
              const on = intakes.includes(o.value)
              return (
                <button
                  key={o.value}
                  type="button"
                  aria-pressed={on}
                  onClick={() =>
                    setIntakes((list) => (on ? list.filter((v) => v !== o.value) : [...list, o.value]))
                  }
                  className={cn(
                    'h-8 w-12 rounded-md border text-sm transition-colors',
                    on
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'bg-background text-muted-foreground hover:bg-accent hover:text-foreground',
                  )}
                >
                  {o.label}
                </button>
              )
            })}
          </div>
        </div>
      </FormSection>

      <FormSection title="Entry requirements">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <F label="Min CGPA" htmlFor="p-cgpa" hint="out of 4.00">
            <Input id="p-cgpa" name="minCgpa" type="number" step="0.01" min={0} max={4} />
          </F>
          <F label="IELTS" htmlFor="p-ielts">
            <Input id="p-ielts" name="ielts" type="number" step="0.5" min={0} max={9} />
          </F>
          <F label="PTE" htmlFor="p-pte">
            <Input id="p-pte" name="pte" type="number" min={10} max={90} />
          </F>
          <label className="flex items-center gap-2 self-end pb-2 text-sm">
            <input type="checkbox" name="moiAccepted" className="size-4" /> MOI accepted
          </label>
        </div>
        <F label="Apply URL" htmlFor="p-apply">
          <Input id="p-apply" name="applyUrl" type="url" placeholder="https://…" />
        </F>
      </FormSection>

      <ActiveSwitch />
    </CreateForm>
  )
}
