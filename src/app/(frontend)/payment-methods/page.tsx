import type { Metadata } from 'next'
import React from 'react'

import PageTemplate, { generateMetadata as generatePageMetadata } from '../[slug]/page'

/** The Payment Methods page is managed in the admin under Pages (slug "payment-methods"). */
const params = () => Promise.resolve({ slug: 'payment-methods' })

export default function PaymentMethodsPage() {
  return <PageTemplate params={params()} />
}

export function generateMetadata(): Promise<Metadata> {
  return generatePageMetadata({ params: params() })
}
