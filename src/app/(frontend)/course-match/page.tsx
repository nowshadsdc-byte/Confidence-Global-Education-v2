import type { Metadata } from 'next'
import React from 'react'

import PageTemplate, { generateMetadata as generatePageMetadata } from '../[slug]/page'

/**
 * The Course Match page is managed in the admin under Pages (slug "course-match"). The
 * programs in the matcher come from the Programs collection.
 */
const params = () => Promise.resolve({ slug: 'course-match' })

export default function CourseMatchPage() {
  return <PageTemplate params={params()} />
}

export function generateMetadata(): Promise<Metadata> {
  return generatePageMetadata({ params: params() })
}
