import { draftMode } from 'next/headers'
import React from 'react'

import type { HomeOfferPopupBlock } from '@/payload-types'

import { OfferPopup } from './Popup'

export async function HomeOfferPopupSection(props: HomeOfferPopupBlock) {
  const image = props.image && typeof props.image === 'object' ? props.image : null
  if (props.enabled === false || !image?.url) return null
  const { isEnabled: preview } = await draftMode()

  return (
    <OfferPopup
      imageURL={image.url}
      imageAlt={props.imageAlt || image.alt || ''}
      buttonLabel={props.buttonLabel || ''}
      link={props.link || ''}
      delaySeconds={props.delaySeconds ?? 5}
      mobileDelaySeconds={props.mobileDelaySeconds ?? 9}
      preview={preview}
    />
  )
}
