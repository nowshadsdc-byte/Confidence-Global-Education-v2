import React from 'react'

import type { HomeDestinationsBlock } from '@/payload-types'

import { getHomeDestinations } from '../shared/getHomeDestinations'
import { Reveal } from '../shared/Reveal'
import shared from '../shared/styles.module.css'
import { DestinationsExplorer } from './Explorer'
import styles from './styles.module.css'

export async function HomeDestinationsSection(props: HomeDestinationsBlock) {
  const { heading, description, globeHint, exploreLabel, capitalLabel } = props
  const destinations = await getHomeDestinations()

  return (
    <Reveal as="section" id="destinations" className={shared.section}>
      <div className={shared.w}>
        <div className={styles.intro}>
          <h2 className={shared.rv}>{heading}</h2>
          {description && <p className={shared.rv}>{description}</p>}
        </div>
        <DestinationsExplorer
          destinations={destinations}
          globeHint={globeHint || ''}
          exploreLabel={exploreLabel || 'Explore'}
          capitalLabel={capitalLabel || 'Capital'}
        />
      </div>
    </Reveal>
  )
}
