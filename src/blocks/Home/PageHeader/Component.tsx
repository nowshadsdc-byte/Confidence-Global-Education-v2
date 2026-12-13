import React from 'react'

import type { PageHeaderBlock } from '@/payload-types'

import { getHomeDestinations } from '../shared/getHomeDestinations'
import shared from '../shared/styles.module.css'
import styles from './styles.module.css'

export async function PageHeaderSection(props: PageHeaderBlock) {
  const { eyebrow, heading, headingHighlight, description, showDestinationStats } = props

  let stats: { value: number; label: string }[] = []
  if (showDestinationStats) {
    const destinations = await getHomeDestinations()
    const regions = new Set(destinations.map((d) => d.region).filter(Boolean)).size
    stats = [
      { value: destinations.length, label: props.destinationsLabel || 'Destinations' },
      ...(regions > 0 ? [{ value: regions, label: props.regionsLabel || 'Regions' }] : []),
    ]
  }

  const hasSide = Boolean(description) || stats.length > 0
  // Long headings get a smaller size so they don't run over too many lines.
  const isLong = `${heading} ${headingHighlight || ''}`.trim().length > 32

  return (
    <header className={styles.head}>
      <div className={`${styles.blob} ${styles.blobRed}`} aria-hidden="true" />
      <div className={`${styles.blob} ${styles.blobBlue}`} aria-hidden="true" />
      <div className={`${shared.w} ${styles.inner} ${hasSide ? '' : styles.single}`}>
        <div>
          {eyebrow && <span className={shared.mono}>{eyebrow}</span>}
          <h1 className={`${styles.title} ${isLong ? styles.long : ''}`}>
            {heading}
            {headingHighlight && (
              <>
                {' '}
                <em>{headingHighlight}</em>
              </>
            )}
          </h1>
        </div>
        {hasSide && (
          <div>
            {description && <p className={styles.lead}>{description}</p>}
            {stats.length > 0 && (
              <div className={styles.stats}>
                {stats.map((stat) => (
                  <div key={stat.label}>
                    <b>{stat.value}</b>
                    <span className={shared.mono}>{stat.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  )
}
