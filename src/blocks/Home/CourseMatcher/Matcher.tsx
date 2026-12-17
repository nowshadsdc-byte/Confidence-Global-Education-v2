'use client'

import Link from 'next/link'
import React, { useEffect, useMemo, useState } from 'react'

import styles from '@/app/(frontend)/destinations/[slug]/styles.module.css'
import {
  duration,
  MONTHS,
  usd,
  type DestinationProgram,
} from '@/app/(frontend)/destinations/[slug]/types'

import { programURL } from '../shared/programTypes'
import shared from '../shared/styles.module.css'

type Props = {
  programs: DestinationProgram[]
  noMatchMessage: string
}

type Sort = 't' | 'c' | 'd' | 'i'
const PAGE_SIZE = 20

const SORTS: Record<Sort, (a: DestinationProgram, b: DestinationProgram) => number> = {
  t: (a, b) => a.tuitionUsd - b.tuitionUsd,
  c: (a, b) => (a.minCgpa || 0) - (b.minCgpa || 0),
  d: (a, b) => a.months - b.months,
  i: (a, b) => (a.ielts || 0) - (b.ielts || 0),
}

const unique = (values: string[]) => Array.from(new Set(values.filter(Boolean))).sort()

type SelectKey = 'country' | 'city' | 'uni' | 'level' | 'field' | 'intake'

/**
 * The global course matcher (Course Match page, from the original design): every partner
 * program, filterable by country, city, university, level, field, intake, budget, CGPA, IELTS,
 * PTE and MOI. The Home "Course finder" can preset country, level and field via the URL
 * (?country=…&level=…&field=…).
 */
export function Matcher({ programs, noMatchMessage }: Props) {
  const budgetMax = Math.max(
    10000,
    Math.ceil(Math.max(0, ...programs.map((p) => p.tuitionUsd)) / 1000) * 1000,
  )

  const initial = {
    country: '',
    city: '',
    uni: '',
    level: '',
    field: '',
    intake: '',
    budget: budgetMax,
    cgpa: '',
    ielts: '',
    pte: '',
    moi: '0',
    sort: 't' as Sort,
  }
  const [st, setSt] = useState(initial)
  const [page, setPage] = useState(1)

  const set = <K extends keyof typeof initial>(key: K, value: (typeof initial)[K]) =>
    setSt((prev) => {
      const next = { ...prev, [key]: value }
      if (key === 'country') {
        next.city = ''
        next.uni = ''
      }
      if (key === 'city') next.uni = ''
      return next
    })
  const setFilter = <K extends keyof typeof initial>(key: K, value: (typeof initial)[K]) => {
    setPage(1)
    set(key, value)
  }

  const options = useMemo(() => {
    const scoped = programs.filter((p) => !st.country || p.country === st.country)
    return {
      country: unique(programs.map((p) => p.country || '')),
      city: unique(scoped.map((p) => p.city)),
      uni: unique(scoped.filter((p) => !st.city || p.city === st.city).map((p) => p.university)),
      level: Array.from(new Map(scoped.map((p) => [p.level, p.levelRank])))
        .sort((a, b) => a[1] - b[1])
        .map(([label]) => label),
      field: unique(scoped.map((p) => p.field)),
      intake: MONTHS.filter((m) => scoped.some((p) => p.intakes.includes(m))),
    }
  }, [programs, st.country, st.city])

  // Presets from the Home course finder (?country=&level=&field=), applied once on load.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const find = (list: string[], value: string | null) => {
      if (!value) return ''
      const v = value.trim().toLowerCase()
      if (v.includes('diploma')) return list.find((o) => o.toLowerCase() === 'diploma') || ''
      return list.find((o) => o.toLowerCase() === v) || ''
    }
    const country = find(unique(programs.map((p) => p.country || '')), params.get('country'))
    const scoped = programs.filter((p) => !country || p.country === country)
    const level = find(unique(scoped.map((p) => p.level)), params.get('level'))
    const field = find(unique(scoped.map((p) => p.field)), params.get('field'))
    if (country || level || field) setSt((prev) => ({ ...prev, country, level, field }))
  }, [programs])

  const results = useMemo(() => {
    const moi = st.moi === '1'
    const hasIelts = st.ielts !== ''
    const hasPte = st.pte !== ''
    return programs
      .filter((p) => {
        if (st.country && p.country !== st.country) return false
        if (st.city && p.city !== st.city) return false
        if (st.uni && p.university !== st.uni) return false
        if (st.level && p.level !== st.level) return false
        if (st.field && p.field !== st.field) return false
        if (st.intake && !p.intakes.includes(st.intake)) return false
        if (st.budget < budgetMax && p.tuitionUsd > st.budget) return false
        if (st.cgpa !== '' && p.minCgpa !== null && p.minCgpa > Number(st.cgpa)) return false
        if (moi || hasIelts || hasPte) {
          const meets =
            (moi && p.moi) ||
            (hasIelts && (p.ielts === null || p.ielts <= Number(st.ielts))) ||
            (hasPte && (p.pte === null || p.pte <= Number(st.pte)))
          if (!meets) return false
        }
        return true
      })
      .sort(SORTS[st.sort])
  }, [programs, st, budgetMax])

  useEffect(() => setPage(1), [st])
  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE))
  const pageResults = results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const select = (key: SelectKey, label: string, all: string) => (
    <label>
      <span>{label}</span>
      <select value={st[key]} onChange={(e) => setFilter(key, e.target.value)}>
        <option value="">{all}</option>
        {options[key].map((v) => (
          <option key={v} value={v}>
            {v}
          </option>
        ))}
      </select>
    </label>
  )

  return (
    <>
      <div className={styles.filters}>
        {select('country', 'Country', 'All countries')}
        {select('city', 'City', 'Any city')}
        {select('uni', 'University', 'All universities')}
        {select('level', 'Level', 'Any level')}
        {select('field', 'Field', 'Any field')}
        {select('intake', 'Intake', 'Any intake')}
        <label>
          <span>
            Budget: <b>{st.budget >= budgetMax ? 'any' : `up to ${usd(st.budget)}`}</b> / year
          </span>
          <input
            type="range"
            min={0}
            max={budgetMax}
            step={500}
            value={st.budget}
            onChange={(e) => setFilter('budget', Number(e.target.value))}
          />
        </label>
        <label>
          <span>Your CGPA (out of 4.00)</span>
          <input
            type="number"
            min={0}
            max={4}
            step={0.01}
            placeholder="e.g. 3.40"
            value={st.cgpa}
            onChange={(e) => setFilter('cgpa', e.target.value)}
          />
        </label>
        <label>
          <span>Your IELTS</span>
          <input
            type="number"
            min={0}
            max={9}
            step={0.5}
            placeholder="e.g. 6.5"
            value={st.ielts}
            onChange={(e) => setFilter('ielts', e.target.value)}
          />
        </label>
        <label>
          <span>Your PTE</span>
          <input
            type="number"
            min={10}
            max={90}
            step={1}
            placeholder="e.g. 58"
            value={st.pte}
            onChange={(e) => setFilter('pte', e.target.value)}
          />
        </label>
        <label>
          <span>MOI certificate</span>
          <select value={st.moi} onChange={(e) => setFilter('moi', e.target.value)}>
            <option value="0">I don’t have one</option>
            <option value="1">I have an MOI certificate</option>
          </select>
        </label>
        <div className={styles.resetCell}>
          <span aria-hidden="true">&nbsp;</span>
          <button
            type="button"
            className={`${shared.btn} ${shared.btnOutline} ${styles.reset}`}
            onClick={() => setSt(initial)}
          >
            Reset filters
          </button>
        </div>
      </div>

      <div className={styles.resultsHead}>
        <b aria-live="polite">
          {results.length} {results.length === 1 ? 'program matches' : 'programs match'}
          {results.length > 0 && (
            <span className={styles.range}>
              {' '}
              · Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, results.length)}
            </span>
          )}
        </b>
        <select
          aria-label="Sort results"
          value={st.sort}
          onChange={(e) => setFilter('sort', e.target.value as Sort)}
        >
          <option value="t">Tuition: low to high</option>
          <option value="c">Min CGPA: low to high</option>
          <option value="d">Duration: shortest first</option>
          <option value="i">IELTS: low to high</option>
        </select>
      </div>

      <div className={styles.results}>
        {results.length > 0 ? (
          pageResults.map((p) => (
            <article key={p.id} className={styles.result}>
              <div className={styles.resultTop}>
                <div>
                  <h3>{p.program}</h3>
                  <p>
                    {[p.university, [p.city, p.country].filter(Boolean).join(', ')]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
                <span className={styles.tag}>{p.level}</span>
              </div>
              <dl className={styles.specs}>
                <div>
                  <dt>Tuition / year</dt>
                  <dd>{p.tuitionUsd ? usd(p.tuitionUsd) : '—'}</dd>
                </div>
                <div>
                  <dt>Duration</dt>
                  <dd>{p.months ? duration(p.months) : '—'}</dd>
                </div>
                <div>
                  <dt>Min CGPA</dt>
                  <dd>{p.minCgpa === null ? '—' : p.minCgpa.toFixed(2)}</dd>
                </div>
                <div>
                  <dt>IELTS</dt>
                  <dd>{p.ielts === null ? '—' : p.ielts.toFixed(1)}</dd>
                </div>
                <div>
                  <dt>PTE</dt>
                  <dd>{p.pte === null ? '—' : p.pte}</dd>
                </div>
                <div>
                  <dt>MOI</dt>
                  <dd>{p.moi ? 'Accepted' : 'Not accepted'}</dd>
                </div>
              </dl>
              <div className={styles.resultFoot}>
                <span>Intakes: {p.intakes.length ? p.intakes.join(', ') : '—'}</span>
                <Link className={shared.btn} href={programURL(p.id, p.program)}>
                  Apply with CGE <i>→</i>
                </Link>
              </div>
            </article>
          ))
        ) : (
          <div className={styles.empty}>{noMatchMessage}</div>
        )}
      </div>
      {pageCount > 1 && (
        <nav className={styles.pagination} aria-label="Course results pages">
          <button
            type="button"
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            disabled={page === 1}
          >
            Previous
          </button>
          <span>Page <b>{page}</b> of {pageCount}</span>
          <button
            type="button"
            onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
            disabled={page === pageCount}
          >
            Next
          </button>
        </nav>
      )}
    </>
  )
}
