import React from 'react'

import type { ServicesListBlock } from '@/payload-types'

import { getServices } from '../shared/getServices'
import { Reveal } from '../shared/Reveal'
import shared from '../shared/styles.module.css'
import styles from './styles.module.css'

export async function ServicesListSection(props: ServicesListBlock) {
  const { eyebrow, heading, showJumpLinks, highlightsLabel, emptyMessage } = props
  const services = await getServices()

  return (
    <Reveal as="section" className={styles.section} aria-label={heading || 'Services'}>
      <div className={shared.w}>
        {eyebrow && <span className={`${shared.mono} ${shared.rv}`}>{eyebrow}</span>}
        {heading && <h2 className={`${styles.title} ${shared.rv}`}>{heading}</h2>}

        {showJumpLinks !== false && services.length > 1 && (
          <nav className={`${styles.jump} ${shared.rv}`} aria-label="Services on this page">
            {services.map((s, i) => (
              <a
                key={s.id}
                href={`#${s.slug}`}
                style={{ '--c': s.color } as React.CSSProperties}
              >
                <span className={styles.dot} aria-hidden="true" />
                {s.title}
                <small>{String(i + 1).padStart(2, '0')}</small>
              </a>
            ))}
          </nav>
        )}

        {services.length === 0 ? (
          <p className={styles.empty}>{emptyMessage}</p>
        ) : (
          <div className={styles.list}>
            {services.map((s, i) => (
              <article
                key={s.id}
                id={s.slug}
                className={`${styles.card} ${shared.rv} ${s.imageURL ? styles.withImage : ''}`}
                style={{ '--c': s.color } as React.CSSProperties}
              >
                <div className={styles.main}>
                  <span className={shared.mono}>{String(i + 1).padStart(2, '0')}</span>
                  <h3>{s.title}</h3>
                  {s.summary && <p className={styles.summary}>{s.summary}</p>}
                  {s.description && <p className={styles.more}>{s.description}</p>}
                </div>
                <div className={styles.side}>
                  {s.imageURL && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className={styles.image} src={s.imageURL} alt={s.imageAlt} loading="lazy" />
                  )}
                  {s.highlights.length > 0 && (
                    <div className={styles.included}>
                      <span className={shared.mono}>{highlightsLabel || 'What’s included'}</span>
                      <ul>
                        {s.highlights.map((h) => (
                          <li key={h}>{h}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </Reveal>
  )
}
