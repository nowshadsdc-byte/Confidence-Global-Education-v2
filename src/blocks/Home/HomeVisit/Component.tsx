import React from 'react'

import type { HomeVisitBlock } from '@/payload-types'

import { Reveal } from '../shared/Reveal'
import { SmartLink } from '../shared/SmartLink'
import shared from '../shared/styles.module.css'
import styles from './styles.module.css'

export function HomeVisitSection(props: HomeVisitBlock) {
  const { eyebrow, heading, description, address, directionsButton, mapsButton, mapEmbedURL, mapTitle } =
    props

  return (
    <Reveal as="section" id="visit" className={styles.visit}>
      <div className={shared.w}>
        <div className={`${styles.card} ${shared.rv}`}>
          <div>
            {eyebrow && <span className={shared.mono}>{eyebrow}</span>}
            <h2 className={styles.title}>{heading}</h2>
            {description && <p className={styles.text}>{description}</p>}
            {address && <p className={`${shared.mono} ${styles.address}`}>{address}</p>}
            <div className={styles.row}>
              {directionsButton?.label && directionsButton.url && (
                <SmartLink className={shared.btn} href={directionsButton.url}>
                  {directionsButton.label} <i>→</i>
                </SmartLink>
              )}
              {mapsButton?.label && mapsButton.url && (
                <SmartLink className={`${shared.btn} ${shared.btnOutline}`} href={mapsButton.url}>
                  {mapsButton.label}
                </SmartLink>
              )}
            </div>
          </div>
          {mapEmbedURL && (
            <div className={styles.map}>
              <iframe
                src={mapEmbedURL}
                title={mapTitle || 'Map'}
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          )}
        </div>
      </div>
    </Reveal>
  )
}
