'use client'

import Link from 'next/link'
import React, { useMemo, useState } from 'react'

import { programURL } from '@/blocks/Home/shared/programTypes'
import shared from '@/blocks/Home/shared/styles.module.css'
import { duration, usd, type DestinationProgram } from '@/app/(frontend)/destinations/[slug]/types'

import styles from '../styles.module.css'

type Sort = 'fee' | 'name' | 'duration'

/** The programs of a university: level chips, sorting and one row per program. */
export function UniversityPrograms({ programs }: { programs: DestinationProgram[] }) {
  const [level, setLevel] = useState('')
  const [sort, setSort] = useState<Sort>('fee')

  const levels = useMemo(
    () =>
      Array.from(
        programs.reduce((m, p) => m.set(p.level, { rank: p.levelRank, n: (m.get(p.level)?.n ?? 0) + 1 }), new Map<string, { rank: number; n: number }>()),
      ).sort((a, b) => a[1].rank - b[1].rank),
    [programs],
  )

  const list = useMemo(() => {
    const by: Record<Sort, (a: DestinationProgram, b: DestinationProgram) => number> = {
      fee: (a, b) => (a.tuitionUsd || Infinity) - (b.tuitionUsd || Infinity),
      name: (a, b) => a.program.localeCompare(b.program),
      duration: (a, b) => (a.months || Infinity) - (b.months || Infinity),
    }
    return programs.filter((p) => !level || p.level === level).sort(by[sort])
  }, [programs, level, sort])

  if (!programs.length) {
    return (
      <div className={styles.emptyCard}>
        <b>Programs are being added</b>
        <p>Talk to a CGE counselor to hear which courses this university offers for the next intake.</p>
        <Link className={shared.btn} href="/#contact">
          Talk to a counselor <i>→</i>
        </Link>
      </div>
    )
  }

  return (
    <>
      <div className={styles.progTools}>
        <div className={styles.chips} role="group" aria-label="Filter by level">
          <button type="button" aria-pressed={!level} onClick={() => setLevel('')}>
            All <span>{programs.length}</span>
          </button>
          {levels.map(([name, { n }]) => (
            <button key={name} type="button" aria-pressed={level === name} onClick={() => setLevel(name)}>
              {name} <span>{n}</span>
            </button>
          ))}
        </div>
        <select aria-label="Sort programs" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
          <option value="fee">Tuition: low to high</option>
          <option value="duration">Duration: shortest first</option>
          <option value="name">Name: A–Z</option>
        </select>
      </div>

      <ul className={styles.progList}>
        {list.map((p) => {
          const href = programURL(p.id, p.program)
          return (
            <li key={p.id} className={styles.prog}>
              <div className={styles.progMain}>
                <div className={styles.progTags}>
                  <span className={styles.levelTag}>{p.level}</span>
                  <span className={styles.progAvailable}>
                    <span aria-hidden="true" /> Currently available
                  </span>
                </div>
                <h3>
                  <Link href={href}>{p.program}</Link>
                </h3>
                <p>
                  {p.field}
                  {p.city ? ` · ${p.city}` : ''}
                </p>
              </div>
              <dl className={styles.progSpecs}>
                <div>
                  <dt>Tuition / yr</dt>
                  <dd>{p.tuitionUsd ? usd(p.tuitionUsd) : '—'}</dd>
                </div>
                <div>
                  <dt>Duration</dt>
                  <dd>{p.months ? duration(p.months) : '—'}</dd>
                </div>
                <div>
                  <dt>IELTS</dt>
                  <dd>{p.ielts === null ? '—' : p.ielts.toFixed(1)}</dd>
                </div>
                <div>
                  <dt>Min CGPA</dt>
                  <dd>{p.minCgpa === null ? '—' : p.minCgpa.toFixed(2)}</dd>
                </div>
              </dl>
              <div className={styles.progSide}>
                <span className={styles.intakes}>
                  {p.intakes.length ? (
                    <>
                      <b>Intakes</b> {p.intakes.join(', ')}
                    </>
                  ) : (
                    <b>Intakes on request</b>
                  )}
                  {p.moi && <em>MOI accepted</em>}
                </span>
                <Link className={`${shared.btn} ${styles.progBtn}`} href={href}>
                  Program details <i>→</i>
                </Link>
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}
