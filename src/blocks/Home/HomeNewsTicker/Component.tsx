import React from 'react'

import type { HomeNewsTickerBlock } from '@/payload-types'

import { SmartLink } from '../shared/SmartLink'
import shared from '../shared/styles.module.css'
import styles from './styles.module.css'

const typeLabel = { offer: 'Offer', update: 'Update', news: 'News' } as const

export function HomeNewsTickerSection({ label, items }: HomeNewsTickerBlock) {
  const list = items || []
  if (!list.length) return null

  // The list is shown twice so the scrolling loop is seamless; the copy is hidden from screen readers.
  const loop = [...list, ...list]

  return (
    <div className={styles.mq} role="region" aria-label="News, offers and updates">
      {label && <span className={`${styles.label} ${shared.mono}`}>{label}</span>}
      <div className={styles.viewport}>
        <div className={styles.track}>
          {loop.map((item, i) => {
            const copy = i >= list.length
            const content = (
              <>
                <b className={`${styles.tag} ${styles[item.type]}`}>{typeLabel[item.type]}</b>
                {item.text}
              </>
            )
            return item.link ? (
              <SmartLink
                key={i}
                className={styles.item}
                href={item.link}
                {...(copy ? { tabIndex: -1, 'aria-hidden': true } : {})}
              >
                {content}
              </SmartLink>
            ) : (
              <span key={i} className={styles.item} {...(copy ? { 'aria-hidden': true } : {})}>
                {content}
              </span>
            )
          })}
        </div>
      </div>
    </div>
  )
}
