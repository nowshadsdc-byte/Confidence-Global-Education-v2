import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath } from 'next/cache'

// University names and cities are shown with their programs, so refresh those pages.
const refresh = () => {
  revalidatePath('/destinations/[slug]', 'page')
  revalidatePath('/universities/[slug]', 'page')
  revalidatePath('/programs/[slug]', 'page')
  revalidatePath('/course-match')
}

export const revalidateUniversity: CollectionAfterChangeHook = ({ doc, req: { payload, context } }) => {
  if (!context.disableRevalidate) {
    payload.logger.info('Revalidating destination and program pages after university change')
    refresh()
  }
  return doc
}

export const revalidateUniversityDelete: CollectionAfterDeleteHook = ({ doc, req: { context } }) => {
  if (!context.disableRevalidate) refresh()
  return doc
}
