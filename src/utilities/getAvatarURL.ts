import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { Media, User } from '@/payload-types'

/** Returns a URL for the user's profile photo (thumbnail when available), or null. */
export async function getAvatarURL(user: Pick<User, 'avatar'>): Promise<string | null> {
  let media: Media | null = null
  if (user.avatar && typeof user.avatar === 'object') media = user.avatar
  else if (typeof user.avatar === 'number') {
    const payload = await getPayload({ config: configPromise })
    media = await payload
      .findByID({ collection: 'media', id: user.avatar, depth: 0, overrideAccess: true })
      .catch(() => null)
  }
  if (!media) return null
  const url = media.sizes?.square?.url || media.sizes?.thumbnail?.url || media.url
  if (!url) return null
  return media.updatedAt ? `${url}?v=${encodeURIComponent(media.updatedAt)}` : url
}
