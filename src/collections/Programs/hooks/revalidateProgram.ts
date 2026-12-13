import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath } from 'next/cache'

// Programs are shown on the destination details pages and their own pages, so refresh them.
export const revalidateProgram: CollectionAfterChangeHook = ({ doc, req: { payload, context } }) => {
  if (!context.disableRevalidate) {
    payload.logger.info('Revalidating destination and program pages after program change')
    revalidatePath('/destinations/[slug]', 'page')
    revalidatePath('/programs/[slug]', 'page')
    revalidatePath('/course-match')
  }

  return doc
}

export const revalidateProgramDelete: CollectionAfterDeleteHook = ({ doc, req: { context } }) => {
  if (!context.disableRevalidate) {
    revalidatePath('/destinations/[slug]', 'page')
    revalidatePath('/programs/[slug]', 'page')
    revalidatePath('/course-match')
  }

  return doc
}
