'use client'

import { useRouter } from 'next/navigation'
import React from 'react'

import { Globe } from '../shared/Globe'
import { destinationURL, type HomeDestination } from '../shared/types'

export function HeroGlobe({ destinations }: { destinations: HomeDestination[] }) {
  const router = useRouter()

  return (
    <Globe
      destinations={destinations}
      ariaLabel="Interactive Earth globe: drag to rotate, click a red country"
      auto
      lon={85}
      onPick={(i) => {
        const d = destinations[i]
        if (d?.slug) router.push(destinationURL(d.slug))
      }}
    />
  )
}
