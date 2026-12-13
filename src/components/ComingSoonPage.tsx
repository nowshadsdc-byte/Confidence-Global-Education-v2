import React from 'react'

export function ComingSoonPage({ title }: { title: string }) {
  return (
    <main className="container flex min-h-[50vh] flex-col items-center justify-center py-24 text-center">
      <h1 className="text-4xl font-semibold">{title}</h1>
      <p className="mt-4 text-lg text-gray-600">Coming soon.</p>
    </main>
  )
}
