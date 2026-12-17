import React from 'react'

import type { HomeDestinationBase } from './types'

import shared from './styles.module.css'

type Props = {
  destination: Pick<HomeDestinationBase, 'name' | 'flagURL' | 'flagSvg'>
  className?: string
}

export function Flag({ destination, className }: Props) {
  const cls = [shared.fl, className].filter(Boolean).join(' ')
  const label = `Flag of ${destination.name}`

  if (destination.flagURL) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className={cls} src={destination.flagURL} alt={label} />
  }

  if (!destination.flagSvg) return null

  return (
    <svg
      className={cls}
      viewBox="0 0 60 40"
      role="img"
      aria-label={label}
      // Flag markup is entered by admins in the Destinations collection.
      dangerouslySetInnerHTML={{ __html: destination.flagSvg }}
    />
  )
}

/** Image source of a flag for drawing on a canvas. */
export const flagImageSource = (d: Pick<HomeDestinationBase, 'flagURL' | 'flagSvg'>) =>
  d.flagURL ||
  (d.flagSvg
    ? 'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40" width="60" height="40">${d.flagSvg}</svg>`,
      )
    : '')
