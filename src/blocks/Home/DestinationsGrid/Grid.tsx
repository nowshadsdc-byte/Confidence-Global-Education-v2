'use client'

import Link from 'next/link'
import React, { useMemo, useState } from 'react'

import { Flag } from '../shared/Flag'
import { CountryMap } from '../shared/CountryMap'
import shared from '../shared/styles.module.css'
import { destinationURL, type HomeDestination } from '../shared/types'
import { useStableValue } from '../shared/useStableValue'
import styles from './styles.module.css'

const ALL = 'all'

type Props = {
  destinations: HomeDestination[]
  showFilter: boolean
  allLabel: string
  capitalLabel: string
  exploreLabel: string
}

export function Grid({
  destinations: destinationsProp,
  showFilter,
  allLabel,
  capitalLabel,
  exploreLabel,
}: Props) {
  const destinations = useStableValue(destinationsProp)
  const [region, setRegion] = useState(ALL)

  const regions = useMemo(() => {
    const counts = new Map<string, number>()
    destinations.forEach((d) => {
      if (d.region) counts.set(d.region, (counts.get(d.region) || 0) + 1)
    })
    return Array.from(counts, ([name, count]) => ({ name, count }))
  }, [destinations])

  // A region that no longer exists (e.g. after editing) falls back to all destinations.
  const activeRegion = regions.some((r) => r.name === region) ? region : ALL
  const visible = activeRegion === ALL ? destinations : destinations.filter((d) => d.region === activeRegion)

  return (
    <>
      {showFilter && regions.length > 1 && (
        <div className={`${styles.filters} ${shared.rv}`} role="group" aria-label="Filter by region">
          <button
            type="button"
            className={activeRegion === ALL ? styles.on : undefined}
            aria-pressed={activeRegion === ALL}
            onClick={() => setRegion(ALL)}
          >
            {allLabel} <span>{destinations.length}</span>
          </button>
          {regions.map((r) => (
            <button
              key={r.name}
              type="button"
              className={activeRegion === r.name ? styles.on : undefined}
              aria-pressed={activeRegion === r.name}
              onClick={() => setRegion(r.name)}
            >
              {r.name} <span>{r.count}</span>
            </button>
          ))}
        </div>
      )}

      <div className={styles.grid}>
        {visible.map((d) => {
          const number = destinations.indexOf(d) + 1
          const href = d.slug ? destinationURL(d.slug) : null
          const content = (
            <>
              <div
                className={styles.scene}
                style={{
                  backgroundImage: d.photoURL
                    ? `url(${d.photoURL})`
                    : `linear-gradient(135deg,${d.colorStart},${d.colorEnd})`,
                }}
              >
                {d.region && <span className={styles.region}>{d.region}</span>}
                <span className={`${shared.mono} ${styles.number}`}>
                  {String(number).padStart(2, '0')}
                </span>
                {!d.photoURL && <CountryMap destination={d} className={styles.map} />}
                <div className={styles.photoStats}>
                  <span className={styles.universityCount}>
                    <b>{d.universityCount}</b> {d.universityCount === 1 ? 'Partner University' : 'Partner Universities'}
                  </span>
                  {d.offerCount > 0 ? (
                    <span className={styles.offerBadge}>
                      <span className={styles.offerPulse} aria-hidden="true" />
                      {d.offerCount} {d.offerCount === 1 ? 'Offer' : 'Offers'}
                    </span>
                  ) : (
                    <span className={styles.noOffer}>No current offers</span>
                  )}
                </div>
              </div>
              <div className={styles.body}>
                <h2 className={styles.name}>
                  <Flag destination={d} />
                  {d.name}
                </h2>
                {(d.capital || d.language) && (
                  <div className={`${shared.mono} ${styles.meta}`}>
                    {d.capital && (
                      <>
                        {capitalLabel} · {d.capital}
                      </>
                    )}
                    {d.capital && d.language ? <> &nbsp;|&nbsp; </> : null}
                    {d.language}
                  </div>
                )}
                {d.cardDescription && <p className={styles.desc}>{d.cardDescription}</p>}
                {href && (
                  <span className={`${shared.btn} ${shared.btnOutline} ${styles.explore}`}>
                    {exploreLabel} {d.name} <i>→</i>
                  </span>
                )}
              </div>
            </>
          )

          // The reveal animation sits on a wrapper so it does not delay the card's hover effect.
          return (
            <div key={d.id} className={`${styles.item} ${shared.rv}`}>
              {href ? (
                <Link href={href} className={styles.card}>
                  {content}
                </Link>
              ) : (
                <article className={styles.card}>{content}</article>
              )}
            </div>
          )
        })}
      </div>
    </>
  )
}
