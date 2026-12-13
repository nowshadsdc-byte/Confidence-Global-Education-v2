'use client'

import React, { useEffect, useRef, useState } from 'react'

import { useStableValue } from './useStableValue'

import type { HomeDestination } from './types'

import { flagImageSource } from './Flag'
import { createGlobe, findFeature, loadWorld, type GlobeAPI } from './geo'
import styles from './globe.module.css'

type Props = {
  destinations: HomeDestination[]
  ariaLabel: string
  auto: boolean
  lon: number
  /** Destination index to rotate to and highlight. */
  focusIndex?: number
  onPick?: (index: number) => void
  className?: string
  controlsClassName?: string
}

export function Globe({
  destinations: destinationsProp,
  ariaLabel,
  auto,
  lon,
  focusIndex,
  onPick,
  className,
  controlsClassName,
}: Props) {
  const destinations = useStableValue(destinationsProp)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const apiRef = useRef<GlobeAPI | null>(null)
  const pickRef = useRef(onPick)
  const focusRef = useRef(focusIndex)
  // Globe item index -> destination index (destinations without coordinates are skipped)
  const indexMap = useRef<number[]>([])
  const [spinning, setSpinning] = useState(auto)

  pickRef.current = onPick
  focusRef.current = focusIndex

  function focusDestination(index: number | undefined) {
    if (typeof index !== 'number' || index < 0) return
    const itemIndex = indexMap.current.indexOf(index)
    if (itemIndex >= 0) apiRef.current?.focus(itemIndex)
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let cancelled = false

    loadWorld().then((world) => {
      if (cancelled) return
      const usable = destinations
        .map((d, i) => ({ d, i }))
        .filter(({ d }) => d.lon !== null && d.lat !== null)
      indexMap.current = usable.map(({ i }) => i)
      const items = usable.map(({ d }) => {
          const src = flagImageSource(d)
          let im: HTMLImageElement | null = null
          if (src) {
            im = new Image()
            im.src = src
          }
          return {
            name: d.name,
            lon: d.lon as number,
            lat: d.lat as number,
            f: findFeature(world.F, d.mapName, d.lon, d.lat),
            im,
          }
        })

      apiRef.current = createGlobe(canvas, {
        items,
        world,
        auto,
        lon,
        zoomClass: styles.zm,
        onPick: (i) => pickRef.current?.(indexMap.current[i]),
      })
      setSpinning(apiRef.current.isAuto())
      focusDestination(focusRef.current)
    })

    return () => {
      cancelled = true
      apiRef.current?.destroy()
      apiRef.current = null
    }
  }, [destinations, auto, lon])

  useEffect(() => {
    focusDestination(focusIndex)
  }, [focusIndex])

  return (
    <div className={[styles.gw, className].filter(Boolean).join(' ')}>
      <canvas ref={canvasRef} className={styles.canvas} aria-label={ariaLabel} />
      <div className={[styles.gc, controlsClassName].filter(Boolean).join(' ')}>
        <button type="button" aria-label="Zoom in" onClick={() => apiRef.current?.zoom(1.3)}>
          +
        </button>
        <button type="button" aria-label="Zoom out" onClick={() => apiRef.current?.zoom(1 / 1.3)}>
          −
        </button>
        <button
          type="button"
          className={styles.sp}
          aria-label="Toggle rotation"
          onClick={() => {
            if (apiRef.current) setSpinning(apiRef.current.toggleAuto())
          }}
        >
          {spinning ? 'Pause' : 'Spin'}
        </button>
      </div>
    </div>
  )
}
