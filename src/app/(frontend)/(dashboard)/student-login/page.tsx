import type { Metadata } from 'next'
import React from 'react'

import { StudentLogin } from './StudentLogin'

export const metadata: Metadata = {
  title: 'Student Portal — Confidence Global Education',
  description: 'Sign in to see your program, total cost and payments by stage.',
  // The portal is private to each student: keep it out of search engines.
  robots: { index: false, follow: false, nocache: true },
}

export default function StudentLoginPage() {
  return <StudentLogin />
}
