import type { Metadata } from 'next'
import React from 'react'

import PageTemplate, { generateMetadata as generatePageMetadata } from '../[slug]/page'

/** The Terms & Conditions page is managed in the admin under Pages (slug "terms-conditions"). */
const params = () => Promise.resolve({ slug: 'terms-conditions' })

export default function TermsConditionsPage() {
  return <PageTemplate params={params()} />
}

export function generateMetadata(): Promise<Metadata> {
  return generatePageMetadata({ params: params() })
}
