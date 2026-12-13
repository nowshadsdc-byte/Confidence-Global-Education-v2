import type { Metadata } from 'next'
import React from 'react'

import PageTemplate, { generateMetadata as generatePageMetadata } from '../[slug]/page'

/** The Return & Refund Policy page is managed in the admin under Pages (slug "return-refund-policy"). */
const params = () => Promise.resolve({ slug: 'return-refund-policy' })

export default function ReturnRefundPolicyPage() {
  return <PageTemplate params={params()} />
}

export function generateMetadata(): Promise<Metadata> {
  return generatePageMetadata({ params: params() })
}
