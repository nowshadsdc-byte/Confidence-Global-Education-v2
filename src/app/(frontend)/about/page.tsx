import type { Metadata } from 'next'
import React from 'react'

import PageTemplate, { generateMetadata as generatePageMetadata } from '../[slug]/page'

/**
 * The About page is managed in the admin under Pages (slug "about"), like the home page:
 * its sections, text and order are edited there and can be checked in Live Preview.
 */
const params = () => Promise.resolve({ slug: 'about' })

export default function AboutPage() {
  return <PageTemplate params={params()} />
}

export function generateMetadata(): Promise<Metadata> {
  return generatePageMetadata({ params: params() })
}
