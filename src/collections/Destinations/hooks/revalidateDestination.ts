import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath } from 'next/cache'

// The home page (globe, cards, form dropdowns), the destinations page and the destination
// details pages show destinations, so refresh them on change.
export const revalidateDestination: CollectionAfterChangeHook = ({
  doc,
  req: { payload, context },
}) => {
  if (!context.disableRevalidate) {
    payload.logger.info('Revalidating home and destination pages after destination change')
    revalidatePath('/')
    revalidatePath('/destinations')
    revalidatePath('/destinations/[slug]', 'page')
    revalidatePath('/programs/[slug]', 'page')
    revalidatePath('/course-match')
  }

  return doc
}

export const revalidateDestinationDelete: CollectionAfterDeleteHook = ({
  doc,
  req: { context },
}) => {
  if (!context.disableRevalidate) {
    revalidatePath('/')
    revalidatePath('/destinations')
    revalidatePath('/destinations/[slug]', 'page')
    revalidatePath('/programs/[slug]', 'page')
    revalidatePath('/course-match')
  }

  return doc
}
