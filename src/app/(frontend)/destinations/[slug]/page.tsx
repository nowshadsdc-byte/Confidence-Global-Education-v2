import type { Metadata } from 'next'
import configPromise from '@payload-config'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import React, { cache } from 'react'

import { programFields, programLevels } from '@/collections/Programs'
import { CountryMap } from '@/blocks/Home/shared/CountryMap'
import { Flag } from '@/blocks/Home/shared/Flag'
import { toHomeDestination } from '@/blocks/Home/shared/getHomeDestinations'
import { Reveal } from '@/blocks/Home/shared/Reveal'
import shared from '@/blocks/Home/shared/styles.module.css'
import { getCachedGlobal } from '@/utilities/getGlobals'

import { ProgramsExplorer } from './ProgramsExplorer'
import styles from './styles.module.css'
import { MONTHS, type DestinationProgram } from './types'

type Args = { params: Promise<{ slug: string }> }

// Data comes from the Destinations and Programs collections through Payload's Local API.
const getDestination = cache(async (slug: string) => {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'destinations',
    depth: 1,
    limit: 1,
    pagination: false,
    where: { and: [{ slug: { equals: slug } }, { active: { equals: true } }] },
  })
  return docs[0] || null
})

const getPrograms = async (destinationID: number): Promise<DestinationProgram[]> => {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'programs',
    depth: 0,
    limit: 1000,
    pagination: false,
    sort: 'tuitionUsd',
    where: {
      and: [{ destination: { equals: destinationID } }, { active: { not_equals: false } }],
    },
  })

  return docs.map((p) => {
    const levelIndex = programLevels.findIndex((o) => o.value === p.level)
    return {
      id: p.id,
      program: p.program,
      university: p.university,
      city: p.city || '',
      level: programLevels[levelIndex]?.label || p.level,
      levelRank: levelIndex,
      field: programFields.find((o) => o.value === p.field)?.label || p.field,
      months: p.durationMonths || 0,
      tuitionUsd: p.tuitionUsd || 0,
      intakes: (p.intakes || [])
        .map((m) => m.charAt(0).toUpperCase() + m.slice(1))
        .sort((a, b) => MONTHS.indexOf(a) - MONTHS.indexOf(b)),
      minCgpa: p.requirements?.minCgpa ?? null,
      ielts: p.requirements?.ielts ?? null,
      pte: p.requirements?.pte ?? null,
      moi: Boolean(p.requirements?.moiAccepted),
      applyUrl: p.applyUrl || '',
    }
  })
}

export default async function DestinationPage({ params }: Args) {
  const { slug } = await params
  const doc = await getDestination(decodeURIComponent(slug))
  if (!doc) notFound()

  const destination = toHomeDestination(doc)
  const programs = await getPrograms(doc.id)
  const why = (doc.whyStudy || []).map((w) => w.point).filter(Boolean)
  const intakes = MONTHS.filter((m) => programs.some((p) => p.intakes.includes(m)))

  return (
    <main className={shared.shell}>
      <header
        className={styles.cph}
        style={{ '--a': destination.colorStart, '--b': destination.colorEnd } as React.CSSProperties}
      >
        <div className={shared.w}>
          <Link href="/destinations" className={styles.back}>
            <i>←</i> All destinations
          </Link>
          <div className={styles.cpg}>
            <div>
              <span className={shared.mono}>
                {destination.region ? `${destination.region} · ` : ''}Study destination
              </span>
              <h1 className={styles.title}>
                <Flag destination={destination} />
                {destination.name}
              </h1>
              {(doc.about || destination.cardDescription) && (
                <p className={styles.lead}>{doc.about || destination.cardDescription}</p>
              )}
              <div className={styles.facts}>
                {destination.capital && (
                  <span>
                    <b>Capital</b> {destination.capital}
                  </span>
                )}
                {destination.language && (
                  <span>
                    <b>Language</b> {destination.language}
                  </span>
                )}
                <span>
                  <b>Intakes</b> {intakes.length ? intakes.join(', ') : '—'}
                </span>
              </div>
              <div className={styles.row}>
                {programs.length > 0 && (
                  <a className={shared.btn} href="#match">
                    Match courses yourself <i>→</i>
                  </a>
                )}
                <Link className={`${shared.btn} ${shared.btnOutline}`} href="/#contact">
                  Talk to a counselor
                </Link>
              </div>
            </div>
            <div
              className={styles.mapBox}
              style={
                destination.photoURL
                  ? { backgroundImage: `url(${destination.photoURL})`, backgroundSize: 'cover' }
                  : undefined
              }
            >
              {!destination.photoURL && (
                <CountryMap destination={destination} className={styles.map} />
              )}
            </div>
          </div>
        </div>
      </header>

      <Reveal as="div" className={`${shared.w} ${styles.content}`}>
        {why.length > 0 && (
          <div className={`${styles.why} ${shared.rv}`}>
            {why.map((point, i) => (
              <div key={i}>
                <b>{String(i + 1).padStart(2, '0')}</b>
                <p>{point}</p>
              </div>
            ))}
          </div>
        )}
        <ProgramsExplorer destinationName={destination.name} programs={programs} />
      </Reveal>
    </main>
  )
}

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'destinations',
    depth: 0,
    limit: 1000,
    pagination: false,
    select: { slug: true },
    where: { active: { equals: true } },
  })
  return docs.filter((d) => d.slug).map((d) => ({ slug: d.slug as string }))
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const doc = await getDestination(decodeURIComponent(slug))
  const settings = await getCachedGlobal('website-settings', 1)()
  const brand = settings.websiteInformation?.brandName
  if (!doc) return { title: brand || 'Destination' }

  const title = `Study in ${doc.name}${brand ? ` | ${brand}` : ''}`
  const description = doc.about || doc.cardDescription || undefined
  return { title, description, openGraph: { title, description } }
}
