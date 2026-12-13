import React from 'react'

import type { HomeServicesBlock } from '@/payload-types'

import { getServices } from '../shared/getServices'
import { Reveal } from '../shared/Reveal'
import shared from '../shared/styles.module.css'
import styles from './styles.module.css'

type Card = { key: string | number; title: string; color: string; description: string; chips: string[] }

export async function HomeServicesSection({ eyebrow, heading, source, services }: HomeServicesBlock) {
  // The Services collection is the default; the manual list is kept as an option.
  const cards: Card[] =
    source === 'manual'
      ? (services || []).map((s, i) => ({
          key: s.id || i,
          title: s.title,
          color: s.color || '#5276af',
          description: s.description || '',
          chips: (s.chips || []).map((c) => c.label).filter(Boolean),
        }))
      : (await getServices()).map((s) => ({
          key: s.id,
          title: s.title,
          color: s.color,
          description: s.summary,
          chips: s.highlights,
        }))

  return (
    <Reveal as="section" id="services" className={shared.section} style={{ paddingTop: 0 }}>
      <div className={shared.w}>
        {eyebrow && <span className={`${shared.mono} ${shared.rv}`}>{eyebrow}</span>}
        <h2 className={`${styles.title} ${shared.rv}`}>{heading}</h2>
        <div className={styles.grid}>
          {cards.map((service, i) => (
            <article
              key={service.key}
              className={`${styles.card} ${shared.rv}`}
              style={{ '--c': service.color } as React.CSSProperties}
            >
              <div>
                <span className={shared.mono}>{String(i + 1).padStart(2, '0')}</span>
                <h3>{service.title}</h3>
                {service.description && <p>{service.description}</p>}
              </div>
              {service.chips.length > 0 && (
                <div className={styles.chips}>
                  {service.chips.map((chip, k) => (
                    <span key={k}>{chip}</span>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </Reveal>
  )
}
