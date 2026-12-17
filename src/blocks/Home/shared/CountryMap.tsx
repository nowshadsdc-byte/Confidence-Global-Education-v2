'use client'

import React, { useEffect, useRef } from 'react'

import { drawCountryMap, findFeature, loadWorld } from './geo'
import type { HomeDestinationBase } from './types'

/** Draws the country outline on a card, the same map style as the home page cards. */
export function CountryMap({
  destination: d,
  className,
}: {
  destination: HomeDestinationBase
  className?: string
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const { bounds, lon, lat, capital, mapName } = d

  useEffect(() => {
    const canvas = ref.current
    if (!canvas || !bounds || lon === null || lat === null) return
    let cancelled = false
    let ro: ResizeObserver | null = null

    loadWorld().then((world) => {
      if (cancelled) return
      const data = { bounds, lon, lat, capital, f: findFeature(world.F, mapName, lon, lat) }
      ro = new ResizeObserver(() => drawCountryMap(canvas, data, world.F))
      ro.observe(canvas)
    })

    return () => {
      cancelled = true
      ro?.disconnect()
    }
    // bounds is compared by value so a refresh with the same data does not redraw
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bounds?.join(','), lon, lat, capital, mapName])

  if (!bounds || lon === null || lat === null) return null
  return <canvas ref={ref} className={className} role="img" aria-label={`Map of ${d.name}`} />
}
