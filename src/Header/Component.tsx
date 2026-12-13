import { HeaderClient } from './Component.client'
import { getCachedGlobal } from '@/utilities/getGlobals'
import type { Header as HeaderData } from '@/payload-types'
import { defaultHeaderData } from './config'
import React from 'react'

export async function Header() {
  const savedData = await getCachedGlobal('header', 1)()
  const headerData: HeaderData = {
    ...savedData,
    brand: {
      ...defaultHeaderData.brand,
      ...savedData.brand,
    },
    navigation: {
      ...defaultHeaderData.navigation,
      ...savedData.navigation,
      items: savedData.navigation?.items ?? defaultHeaderData.navigation.items,
    },
    headerActions: {
      ...defaultHeaderData.headerActions,
      ...savedData.headerActions,
    },
    headerOptions: {
      ...defaultHeaderData.headerOptions,
      ...savedData.headerOptions,
    },
  }

  return <HeaderClient data={headerData} />
}
