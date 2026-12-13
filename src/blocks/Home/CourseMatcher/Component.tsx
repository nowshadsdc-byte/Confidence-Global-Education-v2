import React from 'react'

import type { CourseMatcherBlock } from '@/payload-types'

import shared from '../shared/styles.module.css'
import { getMatcherPrograms } from './getMatcherPrograms'
import { Matcher } from './Matcher'
import styles from './styles.module.css'

export async function CourseMatcherSection(props: CourseMatcherBlock) {
  const programs = await getMatcherPrograms()

  return (
    <section className={styles.section} id="match" aria-label="Course matcher">
      <div className={shared.w}>
        {programs.length > 0 ? (
          <Matcher
            programs={programs}
            noMatchMessage={
              props.noMatchMessage ||
              'No programs match these filters yet. Try a higher budget or lower scores, or talk to a CGE counselor.'
            }
          />
        ) : (
          <p className={styles.empty}>
            {props.emptyMessage || 'Partner programs will be listed here soon.'}
          </p>
        )}
      </div>
    </section>
  )
}
