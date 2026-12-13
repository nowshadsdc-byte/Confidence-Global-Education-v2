import React from 'react'

import type { HomeAboutBlock } from '@/payload-types'

import { Reveal } from '../shared/Reveal'
import shared from '../shared/styles.module.css'
import styles from './styles.module.css'

export function HomeAboutSection({ eyebrow, heading, description, steps, stats }: HomeAboutBlock) {
  return (
    <Reveal as="section" id="about" className={shared.section} style={{ paddingTop: 0 }}>
      <div className={shared.w}>
        {eyebrow && <span className={`${shared.mono} ${shared.rv}`}>{eyebrow}</span>}
        <h2 className={`${styles.title} ${shared.rv}`}>{heading}</h2>
        {description && <p className={`${styles.text} ${shared.rv}`}>{description}</p>}
        {steps && steps.length > 0 && (
          <div className={`${styles.steps} ${shared.rv}`}>
            {steps.map((step, i) => (
              <div key={step.id || i}>
                <h3>{step.title}</h3>
                {step.description && <p>{step.description}</p>}
              </div>
            ))}
          </div>
        )}
        {stats && stats.length > 0 && (
          <div className={`${styles.stats} ${shared.rv}`}>
            {stats.map((stat, i) => (
              <div key={stat.id || i}>
                <b data-n={stat.value}>0</b>
                <span className={shared.mono}>{stat.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </Reveal>
  )
}
