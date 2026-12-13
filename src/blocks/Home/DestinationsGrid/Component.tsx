import React from 'react'

import type { DestinationsGridBlock } from '@/payload-types'

import { getHomeDestinations } from '../shared/getHomeDestinations'
import { Reveal } from '../shared/Reveal'
import shared from '../shared/styles.module.css'
import { Grid } from './Grid'
import styles from './styles.module.css'

export async function DestinationsGridSection(props: DestinationsGridBlock) {
  // Destinations are read through Payload's Local API.
  const destinations = await getHomeDestinations()

  return (
    <Reveal as="section" className={styles.list} aria-label="All destinations">
      <div className={shared.w}>
        {destinations.length > 0 ? (
          <Grid
            destinations={destinations}
            showFilter={props.showRegionFilter !== false}
            allLabel={props.allLabel || 'All'}
            capitalLabel={props.capitalLabel || 'Capital'}
            exploreLabel={props.exploreLabel || 'Explore'}
          />
        ) : (
          <p className={styles.empty}>{props.emptyMessage}</p>
        )}
      </div>
    </Reveal>
  )
}
