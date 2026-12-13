import React from 'react'

import type { HomeCourseFinderBlock } from '@/payload-types'

import { getHomeDestinations } from '../shared/getHomeDestinations'
import { Reveal } from '../shared/Reveal'
import shared from '../shared/styles.module.css'
import { CourseFinderForm } from './Form'
import styles from './styles.module.css'

export async function HomeCourseFinderSection(props: HomeCourseFinderBlock) {
  const { eyebrow, heading, description } = props
  const destinations = await getHomeDestinations()

  return (
    <Reveal as="section" id="finder" className={shared.section} style={{ paddingTop: 0 }}>
      <div className={shared.w}>
        <div className={`${styles.box} ${shared.rv}`}>
          <div>
            {eyebrow && <span className={shared.mono}>{eyebrow}</span>}
            <h2 className={styles.title}>{heading}</h2>
            {description && <p className={styles.text}>{description}</p>}
          </div>
          <CourseFinderForm
            countries={destinations.map((d) => d.name)}
            destinationPlaceholder={props.destinationPlaceholder || 'Any destination'}
            levels={(props.levels || []).map((l) => l.label)}
            defaultLevel={props.defaultLevel || ''}
            fields={(props.fields || []).map((f) => f.label)}
            buttonLabel={props.buttonLabel || ''}
            submitURL={props.submitURL || ''}
          />
        </div>
      </div>
    </Reveal>
  )
}
