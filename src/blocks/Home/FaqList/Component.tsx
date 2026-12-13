import React from 'react'

import type { FaqListBlock } from '@/payload-types'

import { anchorID } from '../shared/anchor'
import { Reveal } from '../shared/Reveal'
import shared from '../shared/styles.module.css'
import styles from './styles.module.css'

const paragraphs = (text: string) =>
  text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)

export function FaqListSection(props: FaqListBlock) {
  const groups = (props.groups || []).map((g, i) => ({
    ...g,
    anchor: anchorID(g.title, `group-${i + 1}`),
    items: g.items || [],
  }))

  // Structured data so search engines can show the questions (schema.org FAQPage).
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: groups.flatMap((g) =>
      g.items.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: paragraphs(item.answer).join(' ') },
      })),
    ),
  }

  return (
    <Reveal as="section" className={styles.section}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <div className={shared.w}>
        {props.showGroupLinks !== false && groups.length > 1 && (
          <nav className={`${styles.jump} ${shared.rv}`} aria-label="Question groups">
            {groups.map((g, i) => (
              <a key={g.id || i} href={`#${g.anchor}`}>
                {g.title}
                <small>{g.items.length}</small>
              </a>
            ))}
          </nav>
        )}

        <div className={styles.groups}>
          {groups.map((g, gi) => (
            <div key={g.id || gi} id={g.anchor} className={`${styles.group} ${shared.rv}`}>
              <div className={styles.groupHead}>
                <span className={shared.mono}>{String(gi + 1).padStart(2, '0')}</span>
                <h2>{g.title}</h2>
              </div>
              <div className={styles.items}>
                {g.items.map((item, ii) => (
                  <details
                    key={item.id || ii}
                    className={styles.item}
                    open={props.openFirst !== false && gi === 0 && ii === 0}
                  >
                    <summary>
                      <span>{item.question}</span>
                      <i aria-hidden="true" />
                    </summary>
                    <div className={styles.answer}>
                      {paragraphs(item.answer).map((p, pi) => (
                        <p key={pi}>{p}</p>
                      ))}
                    </div>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Reveal>
  )
}
