import NextImage from 'next/image'
import React from 'react'

import type { Media } from '@/payload-types'
import { getMediaUrl } from '@/utilities/getMediaUrl'

/** Splits text typed in a textarea into paragraphs: a blank line starts a new one. */
export const toParagraphs = (text?: string | null): string[] =>
  (text || '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)

/** The uploaded image of an upload field, or null when it is missing or not populated. */
export const mediaOf = (value: unknown): Media | null =>
  value && typeof value === 'object' && 'url' in value && (value as Media).url
    ? (value as Media)
    : null

/** Initials for a person without a photo, e.g. "Foysal Hossain" → "FH". */
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')

type PhotoProps = {
  image: Media
  /** Shown when the image has no alt text of its own. */
  alt?: string
  /** The `sizes` attribute, so the browser downloads a file no larger than needed. */
  sizes: string
  className?: string
  priority?: boolean
}

/**
 * An uploaded image that fills its (positioned) parent. Next.js serves a resized, modern
 * format file for the screen, lazy-loaded unless `priority` is set.
 */
export function Photo({ image, alt, sizes, className, priority }: PhotoProps) {
  const focalX = typeof image.focalX === 'number' ? image.focalX : 50
  const focalY = typeof image.focalY === 'number' ? image.focalY : 50

  return (
    <NextImage
      src={getMediaUrl(image.url, image.updatedAt)}
      alt={image.alt || alt || ''}
      fill
      sizes={sizes}
      quality={100}
      priority={priority}
      className={className}
      style={{ objectFit: 'cover', objectPosition: `${focalX}% ${focalY}%` }}
    />
  )
}
