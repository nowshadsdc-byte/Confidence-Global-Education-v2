import React from 'react'

import type { PaymentMethodsBlock } from '@/payload-types'

import { Reveal } from '../shared/Reveal'
import shared from '../shared/styles.module.css'
import styles from './styles.module.css'

export function PaymentMethodsSection(props: PaymentMethodsBlock) {
  const { eyebrow, heading, intro, notice } = props
  const methods = props.methods || []

  return (
    <Reveal as="section" className={styles.section} aria-label={heading || 'Payment methods'}>
      <div className={shared.w}>
        {(eyebrow || heading || intro) && (
          <div className={`${styles.head} ${shared.rv}`}>
            <div>
              {eyebrow && <span className={shared.mono}>{eyebrow}</span>}
              {heading && <h2>{heading}</h2>}
            </div>
            {intro && <p>{intro}</p>}
          </div>
        )}

        <div className={styles.grid}>
          {methods.map((m, i) => (
            <article
              key={m.id || i}
              className={`${styles.card} ${shared.rv}`}
              style={{ '--c': m.color || '#ff5e34' } as React.CSSProperties}
            >
              <span className={shared.mono}>{String(i + 1).padStart(2, '0')}</span>
              <h3>{m.name}</h3>
              {m.description && <p>{m.description}</p>}
              {m.points && m.points.length > 0 && (
                <ul>
                  {m.points.map((pt, pi) => (
                    <li key={pt.id || pi}>{pt.label}</li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>

        {(notice?.title || notice?.text) && (
          <div className={`${styles.notice} ${shared.rv}`} role="note">
            <span className={styles.icon} aria-hidden="true">
              !
            </span>
            <div>
              {notice.title && <b>{notice.title}</b>}
              {notice.text && <p>{notice.text}</p>}
            </div>
          </div>
        )}
      </div>
    </Reveal>
  )
}
