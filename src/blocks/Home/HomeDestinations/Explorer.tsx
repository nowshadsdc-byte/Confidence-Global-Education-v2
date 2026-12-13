'use client'

import { useRouter } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'

import { Flag } from '../shared/Flag'
import { drawCountryMap, findFeature, loadWorld } from '../shared/geo'
import { Globe } from '../shared/Globe'
import shared from '../shared/styles.module.css'
import { destinationURL, type HomeDestination } from '../shared/types'
import styles from './styles.module.css'
import { useStableValue } from '../shared/useStableValue'

type Props = {
  destinations: HomeDestination[]
  globeHint: string
  exploreLabel: string
  capitalLabel: string
}

/** Flag buttons, the sticky globe and the destination cards (interactive part of the section). */
export function DestinationsExplorer({
  destinations: destinationsProp,
  globeHint,
  exploreLabel,
  capitalLabel,
}: Props) {
  const destinations = useStableValue(destinationsProp)
  const router = useRouter()
  const [selected, setSelected] = useState(-1)
  const cardRefs = useRef<(HTMLElement | null)[]>([])
  const mapRefs = useRef<(HTMLCanvasElement | null)[]>([])

  const open = (i: number) => {
    const d = destinations[i]
    if (d?.slug) router.push(destinationURL(d.slug))
  }

  // The card in the middle of the screen selects its country on the globe.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target as HTMLElement
          el.classList.toggle(styles.on, entry.isIntersecting)
          if (entry.isIntersecting) setSelected(Number(el.dataset.i))
        })
      },
      { rootMargin: '-42% 0px -42% 0px' },
    )
    cardRefs.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [destinations])

  // Draw the small country maps on cards without a photo.
  useEffect(() => {
    let cancelled = false
    const observers: ResizeObserver[] = []

    loadWorld().then((world) => {
      if (cancelled) return
      destinations.forEach((d, i) => {
        const canvas = mapRefs.current[i]
        if (!canvas || !d.bounds || d.lon === null || d.lat === null) return
        const data = {
          bounds: d.bounds,
          lon: d.lon,
          lat: d.lat,
          capital: d.capital,
          f: findFeature(world.F, d.mapName, d.lon, d.lat),
        }
        const ro = new ResizeObserver(() => drawCountryMap(canvas, data, world.F))
        ro.observe(canvas)
        observers.push(ro)
      })
    })

    return () => {
      cancelled = true
      observers.forEach((ro) => ro.disconnect())
    }
  }, [destinations])

  const current = destinations[selected]

  return (
    <>
      <div className={`${styles.flags} ${shared.rv}`}>
        {destinations.map((d, i) => (
          <button
            key={d.id}
            type="button"
            className={i === selected ? styles.on : undefined}
            onClick={() => open(i)}
            onMouseEnter={() => setSelected(i)}
          >
            <Flag destination={d} />
            {d.name}
          </button>
        ))}
      </div>

      <div className={styles.dest}>
        <div className={styles.gs}>
          <Globe
            destinations={destinations}
            ariaLabel="Interactive globe that follows the destination you scroll to"
            auto={false}
            lon={20}
            focusIndex={selected}
            onPick={open}
            className={styles.gsGlobe}
            controlsClassName={styles.gsControls}
          />
          <div className={`${shared.mono} ${styles.gsLabel}`}>
            {current ? (
              <>
                <Flag destination={current} />
                {current.name} · {current.capital}
              </>
            ) : (
              globeHint
            )}
          </div>
        </div>

        <div>
          {destinations.map((d, i) => (
            <article
              key={d.id}
              ref={(el) => {
                cardRefs.current[i] = el
              }}
              className={styles.card}
              data-i={i}
              style={{ '--i': i } as React.CSSProperties}
              onClick={() => open(i)}
            >
              <div
                className={styles.scene}
                style={{
                  backgroundImage: d.photoURL
                    ? `url(${d.photoURL})`
                    : `linear-gradient(135deg,${d.colorStart},${d.colorEnd})`,
                }}
              >
                {d.region && <span className={styles.region}>{d.region}</span>}
                {!d.photoURL && (
                  <canvas
                    ref={(el) => {
                      mapRefs.current[i] = el
                    }}
                    className={styles.map}
                    role="img"
                    aria-label={`Map of ${d.name}`}
                  />
                )}
              </div>
              <div className={styles.body}>
                <h3 className={styles.name}>
                  <Flag destination={d} />
                  {d.name}
                </h3>
                <div className={`${shared.mono} ${styles.meta}`}>
                  {capitalLabel} · {d.capital}
                  {d.language ? <> &nbsp;|&nbsp; {d.language}</> : null}
                </div>
                {d.cardDescription && <p>{d.cardDescription}</p>}
                <button
                  type="button"
                  className={`${shared.btn} ${shared.btnOutline} ${styles.explore}`}
                  onClick={(e) => {
                    e.stopPropagation()
                    open(i)
                  }}
                >
                  {exploreLabel} {d.name} <i>→</i>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </>
  )
}
