import type { Metadata } from 'next'
import React from 'react'

import PageTemplate, { generateMetadata as generatePageMetadata } from '../[slug]/page'

/**
 * The Contact Us page is managed in the admin under Pages (slug "contact-us"), like the home
 * page: its sections, text and order are edited there and can be checked in Live Preview.
 */
const params = () => Promise.resolve({ slug: 'contact-us' })

export default function ContactUsPage() {
  return <PageTemplate params={params()} />
}

export function generateMetadata(): Promise<Metadata> {
  return generatePageMetadata({ params: params() })
}
