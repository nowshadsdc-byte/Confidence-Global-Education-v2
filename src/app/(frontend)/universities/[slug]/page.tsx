import type { Metadata } from 'next'
import configPromise from '@payload-config'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import React, { cache } from 'react'

import { CountryMap } from '@/blocks/Home/shared/CountryMap'
import { Flag } from '@/blocks/Home/shared/Flag'
import { toHomeDestination } from '@/blocks/Home/shared/getHomeDestinations'
import { Reveal } from '@/blocks/Home/shared/Reveal'
import shared from '@/blocks/Home/shared/styles.module.css'
import { destinationURL } from '@/blocks/Home/shared/types'
import { MONTHS, usd } from '@/app/(frontend)/destinations/[slug]/types'
import { getCachedGlobal } from '@/utilities/getGlobals'

import { getPrograms, mediaURL, youtubeID } from '../data'
import styles from '../styles.module.css'
import { UniversityPrograms } from './UniversityPrograms'

type Args = { params: Promise<{ slug: string }> }

const MEDIA = {
  url: true,
  filename: true,
  alt: true,
  sizes: {
    thumbnail: { url: true, filename: true },
    medium: { url: true, filename: true },
    large: { url: true, filename: true },
  },
} as const

// A university page, from the Universities collection (and its destination and programs).
const getUniversity = cache(async (slug: string) => {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'universities',
    depth: 1,
    limit: 1,
    pagination: false,
    where: { slug: { equals: slug } },
    populate: { media: MEDIA },
  })
  const doc = docs[0]
  if (!doc) return null

  // Loaded on its own for its colours, flag and map; a hidden destination hides its universities.
  const countryID = typeof doc.country === 'object' ? doc.country?.id : doc.country
  const country = countryID
    ? await payload.findByID({ collection: 'destinations', id: countryID, depth: 1 }).catch(() => null)
    : null
  if (!country || country.active === false) return null
  return { doc, destination: toHomeDestination(country) }
})

/** "Sample University 1" → "SU1", "UNV" → "UNV". */
const initialsOf = (name: string, abbreviation?: string | null) =>
  (abbreviation || name.split(/\s+/).map((w) => w[0]).join(''))
    .replace(/[^A-Za-z0-9]/g, '')
    .slice(0, 3)
    .toUpperCase()

const host = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

export default async function UniversityPage({ params }: Args) {
  const { slug } = await params
  const data = await getUniversity(decodeURIComponent(slug))
  if (!data) notFound()
  const { doc, destination } = data

  const programs = await getPrograms({ university: { equals: doc.id } })
  const logo = mediaURL(doc.logo, 'thumbnail')
  const photo = mediaURL(doc.featuredImage, 'large')
  const video = youtubeID(doc.youtubeUrl)
  const gallery = (doc.gallery || [])
    .map((m) => ({ thumb: mediaURL(m, 'large'), full: mediaURL(m), alt: typeof m === 'object' ? m.alt || '' : '' }))
    .filter((g): g is { thumb: string; full: string | null; alt: string } => Boolean(g.thumb))

  const fees = programs.map((p) => p.tuitionUsd).filter((n) => n > 0)
  const minFee = fees.length ? Math.min(...fees) : null
  const maxFee = fees.length ? Math.max(...fees) : null
  const intakes = MONTHS.filter((m) => programs.some((p) => p.intakes.includes(m)))
  const levels = Array.from(new Map(programs.map((p) => [p.level, p.levelRank])))
    .sort((a, b) => a[1] - b[1])
    .map(([l]) => l)
  const fields = Array.from(new Set(programs.map((p) => p.field))).sort()
  const moi = programs.some((p) => p.moi)
  const place = [doc.city, destination.name].filter(Boolean).join(', ')
  const initials = initialsOf(doc.name, doc.abbreviation)
  const websiteLabel = doc.websiteLabel || 'Explore'
  // Only worth showing when it differs from the name.
  const abbreviation = doc.abbreviation && doc.abbreviation !== doc.name ? doc.abbreviation : null

  const stats = [
    { label: 'Programs', value: programs.length || '—', note: levels.length ? levels.join(' · ') : 'being added' },
    { label: 'Tuition from', value: minFee ? usd(minFee) : '—', note: 'per year (USD)' },
    { label: 'Study levels', value: levels.length || '—', note: fields.length ? plural(fields.length, 'field') + ' of study' : 'ask a counselor' },
    { label: 'Intakes', value: intakes.length || '—', note: intakes.length ? intakes.join(', ') : 'on request' },
  ]

  const details: { label: string; value: React.ReactNode }[] = [
    { label: 'University', value: doc.name },
    { label: 'Abbreviation', value: abbreviation },
    {
      label: 'Country',
      value: (
        <Link href={destinationURL(destination.slug)} className={styles.inlineLink}>
          <Flag destination={destination} />
          {destination.name}
        </Link>
      ),
    },
    { label: 'City', value: doc.city },
    { label: 'Study levels', value: levels.join(', ') },
    { label: 'Fields of study', value: fields.join(', ') },
    { label: 'Tuition / year', value: minFee ? (minFee === maxFee ? usd(minFee) : `${usd(minFee)} – ${usd(maxFee!)}`) : null },
    { label: 'Intakes', value: intakes.join(', ') },
    { label: 'MOI', value: programs.length ? (moi ? 'Accepted on some programs' : 'Not accepted') : null },
    {
      label: 'Website',
      value: doc.websiteUrl ? (
        <a href={doc.websiteUrl} target="_blank" rel="noopener noreferrer" className={styles.inlineLink}>
          {host(doc.websiteUrl)} <span aria-hidden="true">↗</span>
        </a>
      ) : null,
    },
  ]

  return (
    <main className={shared.shell}>
      {/* ------------------------------ hero ------------------------------ */}
      <header
        className={styles.uHead}
        style={{ '--a': destination.colorStart, '--b': destination.colorEnd } as React.CSSProperties}
      >
        <div className={shared.w}>
          <Link href={`${destinationURL(destination.slug)}#universities`} className={styles.back}>
            <i>←</i> Universities in {destination.name}
          </Link>
          <div className={styles.uGrid}>
            <div>
              <span className={shared.mono}>
                University{levels.length ? ` · ${levels.join(' · ')}` : ''}
              </span>
              <h1 className={styles.uTitle}>
                {doc.name}
                {abbreviation && <small>{abbreviation}</small>}
              </h1>
              <p className={styles.where}>
                <Flag destination={destination} />
                <span>
                  <b>{doc.city || destination.name}</b>
                  {doc.city ? ` · ${destination.name}` : ''}
                </span>
              </p>
              {doc.shortDescription && <p className={styles.uLead}>{doc.shortDescription}</p>}

              {doc.presentOffer && (
                <a href="#offer" className={`${styles.offerPill} ${doc.featuredOffer ? styles.offerPillHot : ''}`}>
                  <span>{doc.featuredOffer ? '★ Featured offer' : 'Present offer'}</span>
                  <b>{doc.presentOffer}</b>
                  <i aria-hidden="true">↓</i>
                </a>
              )}

              <div className={styles.uRow}>
                {programs.length > 0 && (
                  <a className={shared.btn} href="#programs">
                    View {plural(programs.length, 'program')} <i>→</i>
                  </a>
                )}
                {doc.websiteUrl && (
                  <a
                    className={`${shared.btn} ${shared.btnOutline}`}
                    href={doc.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {websiteLabel} <i>↗</i>
                  </a>
                )}
                <Link className={`${shared.btn} ${shared.btnOutline}`} href="/#contact">
                  Talk to a counselor
                </Link>
              </div>
            </div>

            <aside className={styles.uCard}>
              <div className={styles.uCardMedia}>
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo} alt="" className={styles.uCardPhoto} />
                ) : destination.photoURL ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={destination.photoURL} alt="" className={styles.uCardPhoto} />
                ) : (
                  <CountryMap destination={destination} className={styles.uCardMap} />
                )}
                {doc.featuredOffer && <span className={styles.uCardBadge}>★ Featured offer</span>}
              </div>
              <span className={styles.uCardLogo} aria-hidden="true">
                {logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logo} alt="" />
                ) : (
                  initials
                )}
              </span>
              <div className={styles.uCardBody}>
                {minFee ? (
                  <>
                    <span className={shared.mono}>Tuition from</span>
                    <b className={styles.price}>
                      {usd(minFee)}
                      <small> / year</small>
                    </b>
                  </>
                ) : (
                  <>
                    <span className={shared.mono}>Programs</span>
                    <b className={`${styles.price} ${styles.priceSoft}`}>Coming soon</b>
                  </>
                )}
                <dl>
                  {programs.length > 0 && (
                    <div>
                      <dt>Programs</dt>
                      <dd>{programs.length}</dd>
                    </div>
                  )}
                  {intakes.length > 0 && (
                    <div>
                      <dt>Next intakes</dt>
                      <dd>{intakes.slice(0, 4).join(', ')}</dd>
                    </div>
                  )}
                  {abbreviation && (
                    <div>
                      <dt>Also known as</dt>
                      <dd>{abbreviation}</dd>
                    </div>
                  )}
                  <div>
                    <dt>Location</dt>
                    <dd>{place}</dd>
                  </div>
                </dl>
              </div>
            </aside>
          </div>
        </div>
      </header>

      <Reveal as="div" className={`${shared.w} ${styles.uContent}`}>
        {/* ------------------------------ offer ------------------------------ */}
        {doc.presentOffer && (
          <section id="offer" className={`${styles.offerBlock} ${doc.featuredOffer ? styles.offerBlockHot : ''} ${shared.rv}`}>
            <div className={styles.offerBlockInner}>
              <div>
                <span className={styles.ribbon}>{doc.featuredOffer ? 'Featured offer' : 'Present offer'}</span>
                <p className={styles.offerBig}>{doc.presentOffer}</p>
                <p className={styles.offerSub}>
                  Available at {doc.name} through Confidence Global Education. Our counselors check your
                  eligibility and handle the application for you.
                </p>
              </div>
              <div className={styles.offerActions}>
                <Link className={shared.btn} href="/#contact">
                  Claim this offer <i>→</i>
                </Link>
                {programs.length > 0 && (
                  <a className={`${shared.btn} ${shared.btnOutline}`} href="#programs">
                    See eligible programs
                  </a>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ------------------------------ about ------------------------------ */}
        {programs.length > 0 && (
          <>
            <h2 className={`${styles.sh2} ${shared.rv}`}>At a glance</h2>
            <div className={`${styles.stats} ${shared.rv}`}>
              {stats.map((s) => (
                <div key={s.label}>
                  <span className={shared.mono}>{s.label}</span>
                  <b>{s.value}</b>
                  <small>{s.note}</small>
                </div>
              ))}
            </div>
          </>
        )}

        <h2 className={`${styles.sh2} ${shared.rv}`}>About {doc.abbreviation || doc.name}</h2>
        <div className={`${styles.about} ${shared.rv}`}>
          {doc.shortDescription && <p className={styles.aboutText}>{doc.shortDescription}</p>}
          <dl className={styles.details}>
            {details
              .filter((row) => row.value)
              .map((row) => (
                <div key={row.label}>
                  <dt>{row.label}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
          </dl>
        </div>

        {/* ------------------------------ media ------------------------------ */}
        {video && (
          <section className={`${styles.block} ${shared.rv}`}>
            <h2 className={styles.sh2}>Campus video</h2>
            <div className={styles.video}>
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${video}`}
                title={`${doc.name} video`}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </section>
        )}

        {gallery.length > 0 && (
          <section className={`${styles.block} ${shared.rv}`}>
            <h2 className={styles.sh2}>Campus gallery</h2>
            <div
              className={`${styles.gallery} ${
                gallery.length === 1 ? styles.galleryOne : gallery.length === 2 ? styles.galleryTwo : gallery.length === 3 ? styles.galleryThree : ''
              }`}
            >
              {gallery.map((g, i) => (
                <a key={i} href={g.full || g.thumb} target="_blank" rel="noopener noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={g.thumb} alt={g.alt || `${doc.name}, picture ${i + 1}`} loading="lazy" />
                </a>
              ))}
            </div>
          </section>
        )}

        {/* ------------------------------ programs ------------------------------ */}
        <section className={`${styles.block} ${shared.rv}`} id="programs">
          <h2 className={styles.sh2}>Programs at {doc.abbreviation || doc.name}</h2>
          <p className={styles.sectionLead}>
            Courses currently open through CGE, with tuition, duration and entry requirements. Open a
            program for the full details and to apply.
          </p>
          <UniversityPrograms programs={programs} />
        </section>

        {/* ------------------------------ call to action ------------------------------ */}
        <section
          className={`${styles.cta} ${shared.rv}`}
          style={{ '--a': destination.colorStart, '--b': destination.colorEnd } as React.CSSProperties}
        >
          <div>
            <span className={shared.mono}>Study in {destination.name}</span>
            <h2>Ready to apply to {doc.abbreviation || doc.name}?</h2>
            <p>Get free guidance on programs, scholarships, documents and your visa.</p>
          </div>
          <Link className={shared.btn} href="/#contact">
            Book a free consultation <i>→</i>
          </Link>
        </section>
      </Reveal>
    </main>
  )
}

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'universities',
    depth: 0,
    limit: 5000,
    pagination: false,
    select: { slug: true },
  })
  return docs.filter((d) => d.slug).map((d) => ({ slug: d.slug }))
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const data = await getUniversity(decodeURIComponent(slug))
  const settings = await getCachedGlobal('website-settings', 1)()
  const brand = settings.websiteInformation?.brandName
  if (!data) return { title: brand || 'University' }

  const { doc, destination } = data
  const title = `${doc.name}, ${destination.name}${brand ? ` | ${brand}` : ''}`
  const description =
    doc.shortDescription || `Programs, fees and entry requirements at ${doc.name}${doc.city ? `, ${doc.city}` : ''}.`
  const image = mediaURL(doc.featuredImage, 'large')
  return { title, description, openGraph: { title, description, ...(image ? { images: [image] } : {}) } }
}
