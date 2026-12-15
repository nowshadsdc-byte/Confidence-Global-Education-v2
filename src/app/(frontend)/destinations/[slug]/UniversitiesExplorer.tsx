'use client'

import Link from 'next/link'
import React, { useMemo, useState } from 'react'

import shared from '@/blocks/Home/shared/styles.module.css'

import { type UniversityCard, universityURL } from '../../universities/shared'
import u from '../../universities/styles.module.css'
import styles from './styles.module.css'
import { usd } from './types'

type Props = {
  destinationName: string
  universities: UniversityCard[]
}

type Offer = '' | 'offer' | 'featured'
type Sort = 'name' | 'fee' | 'programs'

const unique = (values: string[]) => Array.from(new Set(values.filter(Boolean))).sort()

const initials = (c: UniversityCard) =>
  (c.abbreviation || c.name.replace(/[^A-Za-z ]/g, '').split(/\s+/).map((w) => w[0]).join(''))
    .slice(0, 3)
    .toUpperCase()

function Logo({ c, size = 'md' }: { c: UniversityCard; size?: 'md' | 'lg' }) {
  return (
    <span className={`${u.logo} ${size === 'lg' ? u.logoLg : ''}`} aria-hidden="true">
      {c.logoURL ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={c.logoURL} alt="" />
      ) : (
        initials(c)
      )}
    </span>
  )
}

const meta = (c: UniversityCard) =>
  [
    c.city,
    c.programs ? `${c.programs} ${c.programs === 1 ? 'program' : 'programs'}` : '',
    c.fromUsd ? `from ${usd(c.fromUsd)} / year` : '',
  ]
    .filter(Boolean)
    .join(' · ')

/** The universities of a destination: featured offers, filters and one row per university. */
export function UniversitiesExplorer({ destinationName, universities }: Props) {
  const initial = { q: '', city: '', level: '', offer: '' as Offer, sort: 'name' as Sort }
  const [st, setSt] = useState(initial)
  const set = <K extends keyof typeof initial>(key: K, value: (typeof initial)[K]) =>
    setSt((prev) => ({ ...prev, [key]: value }))

  const featured = universities.filter((c) => c.featured)

  const options = useMemo(
    () => ({
      city: unique(universities.map((c) => c.city)),
      level: unique(universities.flatMap((c) => c.levels)),
    }),
    [universities],
  )

  const results = useMemo(() => {
    const q = st.q.trim().toLowerCase()
    const list = universities.filter((c) => {
      if (q && !`${c.name} ${c.abbreviation} ${c.city}`.toLowerCase().includes(q)) return false
      if (st.city && c.city !== st.city) return false
      if (st.level && !c.levels.includes(st.level)) return false
      if (st.offer === 'offer' && !c.presentOffer) return false
      if (st.offer === 'featured' && !c.featured) return false
      return true
    })
    const by: Record<Sort, (a: UniversityCard, b: UniversityCard) => number> = {
      name: (a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name),
      fee: (a, b) => (a.fromUsd ?? Infinity) - (b.fromUsd ?? Infinity),
      programs: (a, b) => b.programs - a.programs,
    }
    return [...list].sort(by[st.sort])
  }, [universities, st])

  const filtered = JSON.stringify(st) !== JSON.stringify(initial)

  return (
    <>
      {featured.length > 0 && (
        <section className={`${u.featured} ${shared.rv}`} aria-labelledby="featured-offers">
          <div className={u.featuredHead}>
            <span className={`${shared.mono} ${u.kicker}`}>
              <span className={u.pulse} aria-hidden="true" /> Limited-time
            </span>
            <h2 id="featured-offers" className={styles.sh2}>
              Featured offers
            </h2>
          </div>
          <div className={u.featuredGrid}>
            {featured.map((c, i) => (
              <article key={c.id} className={u.offerCard} style={{ '--i': i } as React.CSSProperties}>
                <div className={u.offerInner}>
                  <span className={u.ribbon}>Featured offer</span>
                  <div className={u.offerTop}>
                    <Logo c={c} size="lg" />
                    <div>
                      <h3>{c.name}</h3>
                      <p>{meta(c)}</p>
                    </div>
                  </div>
                  <p className={u.offerText}>{c.presentOffer || 'Ask a CGE counselor about the current offer.'}</p>
                  <Link className={shared.btn} href={universityURL(c.slug)}>
                    View university <i>→</i>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <h2 className={`${styles.sh2} ${shared.rv}`} id="universities">
        Universities in {destinationName}
      </h2>
      <p className={`${styles.lead} ${shared.rv}`}>
        CGE partner universities, their current offers and programs. Open a university to see its
        courses, fees and entry requirements.
      </p>

      {universities.length > 0 ? (
        <>
          <div className={`${styles.filters} ${u.filters}`}>
            <label className={u.search}>
              <span>Search</span>
              <input
                type="search"
                placeholder="University name or abbreviation"
                value={st.q}
                onChange={(e) => set('q', e.target.value)}
              />
            </label>
            <label>
              <span>City</span>
              <select value={st.city} onChange={(e) => set('city', e.target.value)}>
                <option value="">Any city</option>
                {options.city.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Level</span>
              <select value={st.level} onChange={(e) => set('level', e.target.value)}>
                <option value="">Any level</option>
                {options.level.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Offers</span>
              <select value={st.offer} onChange={(e) => set('offer', e.target.value as Offer)}>
                <option value="">All universities</option>
                <option value="offer">With a present offer</option>
                <option value="featured">Featured offers only</option>
              </select>
            </label>
          </div>

          <div className={styles.resultsHead}>
            <b aria-live="polite">
              {results.length} {results.length === 1 ? 'university' : 'universities'}
              {filtered && results.length !== universities.length ? ` of ${universities.length}` : ''}
            </b>
            <div className={u.headTools}>
              {filtered && (
                <button type="button" className={u.reset} onClick={() => setSt(initial)}>
                  Reset filters
                </button>
              )}
              <select aria-label="Sort universities" value={st.sort} onChange={(e) => set('sort', e.target.value as Sort)}>
                <option value="name">Featured first, A–Z</option>
                <option value="fee">Lowest tuition first</option>
                <option value="programs">Most programs first</option>
              </select>
            </div>
          </div>

          <ul className={u.list}>
            {results.map((c) => (
              <li key={c.id} className={`${u.row} ${c.featured ? u.rowFeatured : ''}`}>
                <div className={u.who}>
                  <Logo c={c} />
                  <div className={u.whoText}>
                    <h3>
                      {c.name}
                      {c.abbreviation && <small>{c.abbreviation}</small>}
                      {c.featured && <span className={u.star}>★ Featured</span>}
                    </h3>
                    <p>{meta(c) || '—'}</p>
                  </div>
                </div>
                <div className={u.offer}>
                  <span>Present offer</span>
                  {c.presentOffer ? <b>{c.presentOffer}</b> : <em>No current offer</em>}
                </div>
                <Link className={`${shared.btn} ${u.detailsBtn}`} href={universityURL(c.slug)}>
                  University details <i>→</i>
                </Link>
              </li>
            ))}
            {results.length === 0 && (
              <li className={styles.empty}>No universities match these filters. Try another city or level.</li>
            )}
          </ul>
        </>
      ) : (
        <div className={styles.empty}>Partner universities for this destination are being added.</div>
      )}
    </>
  )
}
