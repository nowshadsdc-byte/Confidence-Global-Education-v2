import Link from 'next/link'
import React from 'react'

import type { ProgramDetailsBlock } from '@/payload-types'

import { CountryMap } from '../shared/CountryMap'
import { Flag } from '../shared/Flag'
import { duration, usd, type SectionContext } from '../shared/programTypes'
import { Reveal } from '../shared/Reveal'
import shared from '../shared/styles.module.css'
import { destinationURL } from '../shared/types'
import styles from './styles.module.css'

type Props = ProgramDetailsBlock & { context?: SectionContext }

const dash = (value: React.ReactNode) =>
  value === null || value === undefined || value === '' ? '—' : value

export function ProgramDetailsSection(props: Props) {
  const p = props.context?.program
  if (!p) {
    return (
      <section className={shared.w}>
        <p className={styles.placeholder}>
          The details of the program being viewed appear here on each program page.
        </p>
      </section>
    )
  }

  const d = p.destination
  const place = [p.city, d?.name].filter(Boolean).join(', ')
  const intakes = p.intakes.length ? p.intakes.join(', ') : null

  const requirements = [
    { label: 'Min CGPA', value: p.minCgpa === null ? null : p.minCgpa.toFixed(2), note: 'out of 4.00' },
    { label: 'IELTS', value: p.ielts === null ? null : p.ielts.toFixed(1), note: 'overall band' },
    { label: 'PTE', value: p.pte, note: 'overall score' },
    { label: 'MOI', value: p.moi ? 'Accepted' : 'Not accepted', note: 'medium of instruction' },
  ]

  const details = [
    { label: 'Program', value: p.program },
    {
      label: 'University',
      value: p.universitySlug ? (
        <Link href={`/universities/${p.universitySlug}`} className={styles.inlineLink}>
          {p.university}
        </Link>
      ) : (
        p.university
      ),
    },
    { label: 'City', value: p.city },
    {
      label: 'Destination',
      value: d ? (
        <Link href={destinationURL(d.slug)} className={styles.inlineLink}>
          <Flag destination={d} />
          {d.name}
        </Link>
      ) : null,
    },
    { label: 'Level', value: p.level },
    { label: 'Field of study', value: p.field },
    { label: 'Duration', value: p.months ? duration(p.months) : null },
    { label: 'Tuition / year', value: p.tuitionUsd ? usd(p.tuitionUsd) : null },
    { label: 'Intakes', value: intakes },
  ]

  return (
    <>
      <header
        className={styles.head}
        style={
          {
            '--a': d?.colorStart || '#14163a',
            '--b': d?.colorEnd || '#5276af',
          } as React.CSSProperties
        }
      >
        <div className={shared.w}>
          {p.universitySlug ? (
            <Link href={`/universities/${p.universitySlug}#programs`} className={styles.back}>
              <i>←</i> {p.university} programs
            </Link>
          ) : (
            d && (
              <Link href={`${destinationURL(d.slug)}#universities`} className={styles.back}>
                <i>←</i> {d.name} universities
              </Link>
            )
          )}
          <div className={styles.grid}>
            <div>
              <span className={shared.mono}>
                {p.level} · {p.field}
              </span>
              <h1 className={styles.title}>{p.program}</h1>
              <p className={styles.where}>
                {d && <Flag destination={d} />}
                <span>
                  <b>
                    {p.universitySlug ? (
                      <Link href={`/universities/${p.universitySlug}`} className={styles.inlineLink}>
                        {p.university}
                      </Link>
                    ) : (
                      p.university
                    )}
                  </b>
                  {place ? ` · ${place}` : ''}
                </span>
              </p>
              <div className={styles.facts}>
                {p.months > 0 && (
                  <span>
                    <b>Duration</b> {duration(p.months)}
                  </span>
                )}
                <span>
                  <b>Intakes</b> {intakes || '—'}
                </span>
              </div>
              <div className={styles.row}>
                <a className={shared.btn} href="#apply">
                  {props.applyButtonLabel || 'Apply now'} <i>→</i>
                </a>
                {p.applyUrl && (
                  <a
                    className={`${shared.btn} ${shared.btnOutline}`}
                    href={p.applyUrl}
                    target="_blank"
                    rel="noopener"
                  >
                    {props.websiteButtonLabel || 'University website'} <i>↗</i>
                  </a>
                )}
              </div>
            </div>

            <aside className={styles.summary}>
              <div className={styles.summaryMap}>
                {d && !d.photoURL && <CountryMap destination={d} className={styles.map} />}
                {d?.photoURL && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={d.photoURL} alt="" className={styles.photo} />
                )}
              </div>
              <div className={styles.summaryBody}>
                <span className={shared.mono}>Tuition / year</span>
                <b className={styles.price}>{p.tuitionUsd ? usd(p.tuitionUsd) : '—'}</b>
                <dl>
                  <div>
                    <dt>Level</dt>
                    <dd>{p.level}</dd>
                  </div>
                  <div>
                    <dt>Duration</dt>
                    <dd>{p.months ? duration(p.months) : '—'}</dd>
                  </div>
                  <div>
                    <dt>Location</dt>
                    <dd>{place || '—'}</dd>
                  </div>
                </dl>
              </div>
            </aside>
          </div>
        </div>
      </header>

      <Reveal as="section" className={`${shared.w} ${styles.content}`}>
        <h2 className={`${styles.sh2} ${shared.rv}`}>
          {props.requirementsHeading || 'Entry requirements'}
        </h2>
        <div className={`${styles.reqs} ${shared.rv}`}>
          {requirements.map((r) => (
            <div key={r.label}>
              <span className={shared.mono}>{r.label}</span>
              <b>{dash(r.value)}</b>
              <small>{r.note}</small>
            </div>
          ))}
        </div>

        <h2 className={`${styles.sh2} ${shared.rv}`}>{props.detailsHeading || 'Program details'}</h2>
        <dl className={`${styles.details} ${shared.rv}`}>
          {details.map((row) => (
            <div key={row.label}>
              <dt>{row.label}</dt>
              <dd>{dash(row.value)}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </>
  )
}
