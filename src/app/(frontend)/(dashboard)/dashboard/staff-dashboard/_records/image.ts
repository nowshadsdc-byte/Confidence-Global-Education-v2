import type { Media } from '@/payload-types'

/** An image stored in Media: its ID and a URL for previews. */
export type ImageValue = { id: number; url: string; /** Original file. */ full?: string }

/**
 * Media fields to populate for previews. `url` is computed from `filename`, so
 * both are needed.
 */
export const MEDIA_PREVIEW = {
  url: true,
  filename: true,
  sizes: { thumbnail: { url: true, filename: true }, medium: { url: true, filename: true } },
} as const

/** A populated image as { id, URL }; null when missing or not populated. */
export const toImage = (
  m: number | Media | null | undefined,
  size: 'thumbnail' | 'medium' = 'thumbnail',
): ImageValue | null =>
  m && typeof m === 'object'
    ? { id: m.id, url: m.sizes?.[size]?.url || m.url || '', full: m.url || undefined }
    : null

export const toImages = (list: (number | Media)[] | null | undefined, size?: 'thumbnail' | 'medium') =>
  (list || []).map((m) => toImage(m, size)).filter((v): v is ImageValue => v !== null)
