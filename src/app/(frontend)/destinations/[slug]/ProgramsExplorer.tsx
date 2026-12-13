'use client'

import Link from 'next/link'
import React, { useMemo, useRef, useState } from 'react'

import { programURL } from '@/blocks/Home/shared/programTypes'
import shared from '@/blocks/Home/shared/styles.module.css'

import styles from './styles.module.css'
import { duration, MONTHS, usd, type DestinationProgram } from './types'

type Props = {
  destinationName: string
  programs: DestinationProgram[]
}

type Sort = 't' | 'c' | 'd' | 'i'

const SORTS: Record<Sort, (a: DestinationProgram, b: DestinationProgram) => number> = {
  t: (a, b) => a.tuitionUsd - b.tuitionUsd,
  c: (a, b) => (a.minCgpa || 0) - (b.minCgpa || 0),
  d: (a, b) => a.months - b.months,
  i: (a, b) => (a.ielts || 0) - (b.ielts || 0),
}

const unique = (values: string[]) => Array.from(new Set(values.filter(Boolean))).sort()

/** Partner universities and the course matcher of a destination page (from the original design). */
export function ProgramsExplorer({ destinationName, programs }: Props) {
  const budgetMax = Math.max(
    10000,
    Math.ceil(Math.max(0, ...programs.map((p) => p.tuitionUsd)) / 1000) * 1000,
  )

  const initial = {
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
  const matchRef = useRef<HTMLHeadingElement>(null)

  const set = <K extends keyof typeof initial>(key: K, value: (typeof initial)[K]) =>
    setSt((prev) => {
      const next = { ...prev, [key]: value }
      if (key === 'city') next.uni = ''
      return next
    })

  // Universities with their number of programs and lowest tuition.
  const universities = useMemo(() => {
    const map = new Map<string, { name: string; city: string; count: number; from: number }>()
    programs.forEach((p) => {
      const u = map.get(p.university) || { name: p.university, city: p.city, count: 0, from: Infinity }
      u.count += 1
      u.from = Math.min(u.from, p.tuitionUsd)
      map.set(p.university, u)
    })
    return Array.from(map.values())
  }, [programs])

  const options = useMemo(
    () => ({
      city: unique(programs.map((p) => p.city)),
      uni: unique(programs.filter((p) => !st.city || p.city === st.city).map((p) => p.university)),
      level: Array.from(new Map(programs.map((p) => [p.level, p.levelRank])))
        .sort((a, b) => a[1] - b[1])
        .map(([label]) => label),
      field: unique(programs.map((p) => p.field)),
      intake: MONTHS.filter((m) => programs.some((p) => p.intakes.includes(m))),
    }),
    [programs, st.city],
  )

  const results = useMemo(() => {
    const moi = st.moi === '1'
    const hasIelts = st.ielts !== ''
    const hasPte = st.pte !== ''
    return programs
      .filter((p) => {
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

  const pickUniversity = (name: string) => {
    setSt((prev) => ({ ...prev, city: '', uni: name }))
    matchRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const select = (key: 'city' | 'uni' | 'level' | 'field' | 'intake', label: string, all: string) => (
    <label>
      <span>{label}</span>
      <select value={st[key]} onChange={(e) => set(key, e.target.value)}>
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
      <h2 className={`${styles.sh2} ${shared.rv}`}>CGE partner universities in {destinationName}</h2>
      <div className={`${styles.unis} ${shared.rv}`}>
        {universities.length > 0 ? (
          universities.map((u) => (
            <button key={u.name} type="button" onClick={() => pickUniversity(u.name)}>
              <b>{u.name}</b>
              <span>
                {u.city ? `${u.city} · ` : ''}
                {u.count} {u.count === 1 ? 'program' : 'programs'} · from {usd(u.from)} / year
              </span>
            </button>
          ))
        ) : (
          <div className={styles.empty}>Partner universities for this destination are being added.</div>
        )}
      </div>

      {programs.length > 0 && (
        <>
          <h2 className={`${styles.sh2} ${shared.rv}`} id="match" ref={matchRef}>
            Find your match in {destinationName}
          </h2>
          <p className={`${styles.lead} ${shared.rv}`}>
            Set your budget, CGPA and language scores to see the programs you are eligible for —
            courses, cost, duration and entry requirements in one place.
          </p>

          <div className={styles.filters}>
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
                onChange={(e) => set('budget', Number(e.target.value))}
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
                onChange={(e) => set('cgpa', e.target.value)}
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
                onChange={(e) => set('ielts', e.target.value)}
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
                onChange={(e) => set('pte', e.target.value)}
              />
            </label>
            <label>
              <span>MOI certificate</span>
              <select value={st.moi} onChange={(e) => set('moi', e.target.value)}>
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
            </b>
            <select
              aria-label="Sort results"
              value={st.sort}
              onChange={(e) => set('sort', e.target.value as Sort)}
            >
              <option value="t">Tuition: low to high</option>
              <option value="c">Min CGPA: low to high</option>
              <option value="d">Duration: shortest first</option>
              <option value="i">IELTS: low to high</option>
            </select>
          </div>

          <div className={styles.results}>
            {results.length > 0 ? (
              results.map((p) => (
                <article key={p.id} className={styles.result}>
                  <div className={styles.resultTop}>
                    <div>
                      <h3>{p.program}</h3>
                      <p>
                        {p.university}
                        {p.city ? ` · ${p.city}` : ''}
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
              <div className={styles.empty}>
                No programs match these filters yet. Try a higher budget or lower scores, or talk to
                a CGE counselor.
              </div>
            )}
          </div>
        </>
      )}
    </>
  )
}
