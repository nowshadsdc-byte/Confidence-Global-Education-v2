import type { Metadata } from 'next'
import React from 'react'

import PageTemplate, { generateMetadata as generatePageMetadata } from '../[slug]/page'

/**
 * The Destinations page is managed in the admin under Pages (slug "destinations"), like the
 * home page. Its sections, text and order are edited there and can be checked in Live Preview.
 */
const params = () => Promise.resolve({ slug: 'destinations' })

export default function DestinationsPage() {
  return <PageTemplate params={params()} />
}

export function generateMetadata(): Promise<Metadata> {
  return generatePageMetadata({ params: params() })
}
