import type { Metadata } from 'next'
import React from 'react'

import PageTemplate, { generateMetadata as generatePageMetadata } from '../[slug]/page'

/** The FAQ page is managed in the admin under Pages (slug "faq"). */
const params = () => Promise.resolve({ slug: 'faq' })

export default function FAQPage() {
  return <PageTemplate params={params()} />
}

export function generateMetadata(): Promise<Metadata> {
  return generatePageMetadata({ params: params() })
}
