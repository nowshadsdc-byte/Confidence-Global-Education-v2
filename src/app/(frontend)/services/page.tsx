import type { Metadata } from 'next'
import React from 'react'

import PageTemplate, { generateMetadata as generatePageMetadata } from '../[slug]/page'

/**
 * The Services page is managed in the admin under Pages (slug "services"), like the home and
 * destinations pages. The services themselves come from the Services collection.
 */
const params = () => Promise.resolve({ slug: 'services' })

export default function ServicesPage() {
  return <PageTemplate params={params()} />
}

export function generateMetadata(): Promise<Metadata> {
  return generatePageMetadata({ params: params() })
}
