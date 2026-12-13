import React from 'react'

import type { CtaBannerBlock } from '@/payload-types'

import { SmartLink } from '../shared/SmartLink'
import shared from '../shared/styles.module.css'
import styles from './styles.module.css'

export function CtaBannerSection({ eyebrow, heading, description, button }: CtaBannerBlock) {
  return (
    <section className={styles.ctaWrap}>
      <div className={styles.cta}>
        <div className={`${shared.w} ${styles.ctaInner}`}>
          <div>
            {eyebrow && <span className={`${shared.mono} ${styles.ctaEyebrow}`}>{eyebrow}</span>}
            <h2 className={styles.ctaTitle}>{heading}</h2>
            {description && <p className={styles.ctaText}>{description}</p>}
          </div>
          {button?.label && button.url && (
            <SmartLink className={`${shared.btn} ${styles.ctaBtn}`} href={button.url}>
              {button.label} <i>→</i>
            </SmartLink>
          )}
        </div>
      </div>
    </section>
  )
}
