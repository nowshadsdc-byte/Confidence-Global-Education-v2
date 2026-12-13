import type { Metadata } from 'next'
import React from 'react'

import PageTemplate, { generateMetadata as generatePageMetadata } from '../[slug]/page'

/** The Privacy Policy page is managed in the admin under Pages (slug "privacy-policy"). */
const params = () => Promise.resolve({ slug: 'privacy-policy' })

export default function PrivacyPolicyPage() {
  return <PageTemplate params={params()} />
}

export function generateMetadata(): Promise<Metadata> {
  return generatePageMetadata({ params: params() })
}
