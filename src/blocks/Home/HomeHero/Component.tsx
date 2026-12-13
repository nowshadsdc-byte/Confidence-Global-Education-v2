import React from 'react'

import type { HomeHeroBlock } from '@/payload-types'

import { getHomeDestinations } from '../shared/getHomeDestinations'
import { SmartLink } from '../shared/SmartLink'
import shared from '../shared/styles.module.css'
import { HeroGlobe } from './HeroGlobe'
import styles from './styles.module.css'

export async function HomeHeroSection(props: HomeHeroBlock) {
  const { eyebrow, heading, headingHighlight, description, primaryButton, secondaryButton, tags, globeHint } =
    props
  const destinations = await getHomeDestinations()

  // Each word animates in one after another, the highlighted part as one piece.
  const words = (heading || '').split(/\s+/).filter(Boolean)
  const delay = (k: number) => ({ animationDelay: `${0.15 + k * 0.09}s` })

  return (
    <header className={styles.hero} id="top">
      <div className={`${styles.blob} ${styles.blobRed}`} />
      <div className={`${styles.blob} ${styles.blobBlue}`} />
      <div className={`${shared.w} ${styles.grid}`}>
        <div>
          {eyebrow && <span className={shared.mono}>{eyebrow}</span>}
          <h1 className={styles.title}>
            {words.map((word, k) => (
              <React.Fragment key={k}>
                <span style={delay(k)}>{word}</span>{' '}
              </React.Fragment>
            ))}
            {headingHighlight && (
              <span style={delay(words.length)}>
                <em>{headingHighlight}</em>
              </span>
            )}
          </h1>
          {description && <p className={styles.lead}>{description}</p>}
          <div className={styles.row}>
            {primaryButton?.label && primaryButton.url && (
              <SmartLink className={shared.btn} href={primaryButton.url}>
                {primaryButton.label} <i>→</i>
              </SmartLink>
            )}
            {secondaryButton?.label && secondaryButton.url && (
              <SmartLink className={`${shared.btn} ${shared.btnOutline}`} href={secondaryButton.url}>
                {secondaryButton.label}
              </SmartLink>
            )}
          </div>
          {tags && tags.length > 0 && (
            <div className={styles.pills}>
              {tags.map((tag, i) => (
                <span key={tag.id || i}>{tag.label}</span>
              ))}
            </div>
          )}
        </div>
        <div>
          <HeroGlobe destinations={destinations} />
          {globeHint && <div className={`${shared.mono} ${styles.hint}`}>{globeHint}</div>}
        </div>
      </div>
    </header>
  )
}
