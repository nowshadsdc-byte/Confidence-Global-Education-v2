import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath } from 'next/cache'

// Services are listed on the Services page and the home page, so refresh both on change.
export const revalidateService: CollectionAfterChangeHook = ({ doc, req: { payload, context } }) => {
  if (!context.disableRevalidate) {
    payload.logger.info('Revalidating services and home pages after service change')
    revalidatePath('/services')
    revalidatePath('/')
  }

  return doc
}

export const revalidateServiceDelete: CollectionAfterDeleteHook = ({ doc, req: { context } }) => {
  if (!context.disableRevalidate) {
    revalidatePath('/services')
    revalidatePath('/')
  }

  return doc
}
