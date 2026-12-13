import type { Metadata } from 'next'

import { cn } from '@/utilities/ui'
import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import React from 'react'

import { AdminBar } from '@/components/AdminBar'
import { HideOnDashboard } from '@/components/HideOnDashboard'
import { Footer } from '@/Footer/Component'
import { Header } from '@/Header/Component'
import { Providers } from '@/providers'
import { InitTheme } from '@/providers/Theme/InitTheme'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { draftMode } from 'next/headers'

import './globals.css'
import { getServerSideURL } from '@/utilities/getURL'

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { isEnabled } = await draftMode()

  return (
    <html className={cn(GeistSans.variable, GeistMono.variable)} lang="en" suppressHydrationWarning>
      <head>
        <InitTheme />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;400;500;600&family=Sometype+Mono&family=Hind+Siliguri:wght@500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Providers>
          <HideOnDashboard>
            <AdminBar
              adminBarProps={{
                preview: isEnabled,
              }}
            />

            <Header />
          </HideOnDashboard>
          {children}
          <HideOnDashboard>
            <Footer />
          </HideOnDashboard>
        </Providers>
      </body>
    </html>
  )
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getCachedGlobal('website-settings', 1)()
  const info = settings.websiteInformation
  const brandName = info?.brandName || 'Website'
  const title = info?.websiteTitle || brandName
  const favicon = info?.favicon
  const faviconURL = typeof favicon === 'object' && favicon ? favicon.url : null
  const description = info?.websiteTagline || undefined

  return {
    title,
    description,
    metadataBase: new URL(getServerSideURL()),
    icons: faviconURL ? { icon: faviconURL } : { icon: ['/favicon.ico', '/favicon.svg'] },
    openGraph: mergeOpenGraph({
      description,
      siteName: brandName,
      title,
    }),
    twitter: {
      card: 'summary_large_image',
      creator: '@payloadcms',
    },
  }
}
