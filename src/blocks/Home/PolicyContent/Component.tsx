import React from 'react'

import RichText from '@/components/RichText'
import type { PolicyContentBlock } from '@/payload-types'

import { anchorID } from '../shared/anchor'
import { Reveal } from '../shared/Reveal'
import shared from '../shared/styles.module.css'
import styles from './styles.module.css'

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

export function PolicyContentSection(props: PolicyContentBlock) {
  const { lastUpdated, lastUpdatedLabel, intro, showContents, contentsLabel } = props
  const sections = (props.sections || []).map((s, i) => ({
    ...s,
    anchor: `${String(i + 1).padStart(2, '0')}-${anchorID(s.heading, 'section')}`,
  }))
  const withContents = showContents !== false && sections.length > 1

  return (
    <Reveal as="section" className={styles.section}>
      <div className={`${shared.w} ${styles.grid} ${withContents ? '' : styles.single}`}>
        {withContents && (
          <nav className={styles.toc} aria-label={contentsLabel || 'On this page'}>
            <span className={shared.mono}>{contentsLabel || 'On this page'}</span>
            <ol>
              {sections.map((s, i) => (
                <li key={s.id || i}>
                  <a href={`#${s.anchor}`}>
                    <small>{String(i + 1).padStart(2, '0')}</small>
                    {s.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div className={styles.main}>
          {(lastUpdated || intro) && (
            <div className={`${styles.intro} ${shared.rv}`}>
              {lastUpdated && (
                <span className={shared.mono}>
                  {lastUpdatedLabel || 'Last updated'} · {formatDate(lastUpdated)}
                </span>
              )}
              {intro && <p>{intro}</p>}
            </div>
          )}

          {sections.map((s, i) => (
            <article key={s.id || i} id={s.anchor} className={`${styles.item} ${shared.rv}`}>
              <span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h2>{s.heading}</h2>
                {s.body && (
                  <RichText
                    className={styles.body}
                    data={s.body}
                    enableGutter={false}
                    enableProse={false}
                  />
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </Reveal>
  )
}
