/**
 * Seeds the Destinations and Programs collections and the "home" page with the content of the
 * original static site (cge-siteHTML/index.html).
 *
 * Run once with:  npx payload run src/endpoints/seed/cge/seed-home.ts
 *
 * It never overwrites existing content: destinations, programs and the home page are only
 * created when they do not exist yet.
 */
import { getPayload } from 'payload'
import config from '@payload-config'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

import { programFields, programLevels } from '../../../collections/Programs'

type Country = [
  string, // name
  string, // region
  [number, number, number, number], // west, south, east, north
  string, // capital
  string, // language
  number, // longitude
  number, // latitude
  string, // map name
  string, // card colour start
  string, // card colour end
  string, // card description
]

type SeedData = {
  C: Country[]
  FL: Record<string, string>
  INFO: Record<string, { a: string; w: string[] }>
  PROG: {
    university: string
    country: string
    city: string
    program: string
    level: string
    field: string
    months: number
    intakes: string[]
    tuitionUsd: number
    minCgpa: number
    ielts: number
    pte: number
    moi: boolean
    applyUrl: string
  }[]
  NEWS: [string, string][]
}

const dirname = path.dirname(fileURLToPath(import.meta.url))
const data: SeedData = JSON.parse(fs.readFileSync(path.join(dirname, 'home-data.json'), 'utf-8'))
const context = { disableRevalidate: true }

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const payload = await getPayload({ config })

// Destinations
const destinationIDs = new Map<string, number | string>()
const existingDestinations = await payload.find({
  collection: 'destinations',
  limit: 0,
  pagination: false,
  depth: 0,
})
existingDestinations.docs.forEach((doc) => destinationIDs.set(doc.name, doc.id))

for (const [index, c] of data.C.entries()) {
  const [name, region, bounds, capital, language, lon, lat, mapName, colorStart, colorEnd, card] = c
  if (destinationIDs.has(name)) continue
  const info = data.INFO[name]
  const doc = await payload.create({
    collection: 'destinations',
    context,
    data: {
      name,
      slug: slugify(name),
      region,
      capital,
      language,
      cardDescription: card,
      about: info?.a,
      whyStudy: (info?.w || []).map((point) => ({ point })),
      flagSvg: data.FL[name],
      mapName,
      longitude: lon,
      latitude: lat,
      mapBounds: { west: bounds[0], south: bounds[1], east: bounds[2], north: bounds[3] },
      cardColors: { start: colorStart, end: colorEnd },
      displayOrder: index + 1,
      active: true,
    },
  })
  destinationIDs.set(name, doc.id)
}
payload.logger.info(`Destinations: ${destinationIDs.size}`)

// Programs
const programCount = await payload.count({ collection: 'programs' })
if (programCount.totalDocs === 0) {
  const levelValue = (label: string) => programLevels.find((o) => o.label === label)?.value
  const fieldValue = (label: string) => programFields.find((o) => o.label === label)?.value

  // Universities are their own collection: create each one once, by name and country.
  const universityIDs = new Map<string, number>()
  const universityID = async (name: string, country: number, city: string) => {
    const key = `${country}:${name}`
    const known = universityIDs.get(key)
    if (known) return known
    const { docs } = await payload.find({
      collection: 'universities',
      where: { and: [{ name: { equals: name } }, { country: { equals: country } }] },
      limit: 1,
      depth: 0,
    })
    const id =
      docs[0]?.id ??
      (await payload.create({ collection: 'universities', context, data: { name, slug: slugify(name), country, city } })).id
    universityIDs.set(key, id)
    return id
  }

  for (const p of data.PROG) {
    const destination = destinationIDs.get(p.country)
    const level = levelValue(p.level)
    const field = fieldValue(p.field)
    if (!destination || !level || !field) {
      payload.logger.warn(`Skipped program "${p.program}" (${p.country})`)
      continue
    }
    await payload.create({
      collection: 'programs',
      context,
      data: {
        program: p.program,
        university: await universityID(p.university, destination as number, p.city),
        destination: destination as number,
        city: p.city,
        level: level as 'masters',
        field: field as 'science',
        durationMonths: p.months,
        tuitionUsd: p.tuitionUsd,
        intakes: p.intakes.map((m) => m.toLowerCase()) as 'jan'[],
        requirements: { minCgpa: p.minCgpa, ielts: p.ielts, pte: p.pte, moiAccepted: p.moi },
        applyUrl: p.applyUrl || undefined,
        active: true,
      },
    })
  }
  payload.logger.info(`Programs created: ${data.PROG.length}`)
} else {
  payload.logger.info(`Programs already exist (${programCount.totalDocs}), skipped`)
}

// Home page
const existingHome = await payload.find({
  collection: 'pages',
  where: { slug: { equals: 'home' } },
  limit: 1,
  depth: 0,
  draft: true,
})

if (existingHome.docs.length) {
  payload.logger.info('Home page already exists, skipped')
} else {
  const poster = await payload.create({
    collection: 'media',
    data: {
      alt: 'Study in China, 2027 intake: costs lower than Bangladesh, 100% scholarship opportunities, 99% visa ratio.',
    },
    filePath: path.join(dirname, 'offer-poster.jpg'),
  })

  await payload.create({
    collection: 'pages',
    context,
    data: {
      title: 'Home',
      slug: 'home',
      _status: 'published',
      hero: { type: 'none' },
      meta: {
        title: 'Confidence Global Education — Study Abroad Guidance',
        description:
          'Empowering students to study abroad with expert guidance in admissions, visas, scholarships & career counseling.',
      },
      layout: [
        {
          blockType: 'homeHero',
          eyebrow: 'Study abroad · Admissions · Visas · Scholarships',
          heading: 'Your global education journey',
          headingHighlight: 'starts here.',
          description:
            'Empowering students to study abroad with expert guidance in admissions, visas, scholarships & career counseling.',
          primaryButton: { label: 'Book a free consultation', url: '#contact' },
          secondaryButton: { label: 'Explore destinations', url: '#destinations' },
          tags: ['Admissions', 'Visa support', 'Scholarships', 'Career counseling'].map((label) => ({
            label,
          })),
          globeHint: 'Drag to rotate · pinch or +/− to zoom · click a red country',
        },
        {
          blockType: 'homeNewsTicker',
          label: 'Latest',
          items: data.NEWS.map(([type, text]) => ({
            type: type.toLowerCase() as 'news',
            text,
            link: '#contact',
          })),
        },
        {
          blockType: 'homeDestinations',
          heading: 'Data-Driven Insights. Meaningful Impact.',
          description:
            'We match every student to the right country using real admissions, visa and scholarship criteria — so your choice of destination is informed, confident and built around your goals.',
          globeHint: 'Scroll to explore · drag to spin',
          exploreLabel: 'Explore',
          capitalLabel: 'Capital',
        },
        {
          blockType: 'homeServices',
          eyebrow: 'What we do',
          heading: 'End-to-end guidance, from first call to first day.',
          services: [
            {
              title: 'Admissions',
              color: '#ff5e34',
              description:
                'Course and university shortlisting, application strategy, statements of purpose and documents — handled with care.',
              chips: ['Shortlisting', 'Applications', 'SOP & CV', 'Offer tracking'],
            },
            {
              title: 'Visa Support',
              color: '#5276af',
              description:
                'Clear checklists, document review and interview preparation so your visa file is complete and your confidence is high.',
              chips: ['Checklists', 'Document review', 'Interview prep'],
            },
            {
              title: 'Scholarships',
              color: '#889f46',
              description:
                'We help you find funding you may qualify for and present the strongest possible case for it.',
              chips: ['Scholarship search', 'Eligibility check', 'Applications'],
            },
            {
              title: 'Career Counseling',
              color: '#f6b825',
              description:
                'Choose a course with a future in mind — from aligning your interests to graduate outcomes and work pathways.',
              chips: ['Course matching', 'Career pathways', 'Pre-departure'],
            },
          ].map((s) => ({ ...s, chips: s.chips.map((label) => ({ label })) })),
        },
        {
          blockType: 'homeCourseFinder',
          eyebrow: 'Course Finder',
          heading: 'Find your best-fit course.',
          description:
            'Tell us what you’re looking for and we’ll build a personalised shortlist for you.',
          destinationPlaceholder: 'Any destination',
          levels: ['Foundation / Diploma', 'Bachelor’s', 'Master’s', 'PhD'].map((label) => ({
            label,
          })),
          defaultLevel: 'Master’s',
          fields: programFields.map((o) => ({ label: o.label })),
          buttonLabel: 'Match me with courses',
          submitURL: '#contact',
        },
        {
          blockType: 'homeAbout',
          eyebrow: 'About Us',
          heading: 'Confidence in every step of your global education journey.',
          description:
            'Confidence Global Education empowers students to study abroad with expert guidance in admissions, visas, scholarships and career counseling.',
          steps: [
            { title: 'Consult', description: 'A free one-to-one session to understand your goals.' },
            { title: 'Shortlist', description: 'Countries, universities and courses matched to you.' },
            { title: 'Apply', description: 'Polished applications, tracked through to offers.' },
            { title: 'Visa & funding', description: 'Visa preparation and scholarship support.' },
            { title: 'Depart', description: 'Pre-departure guidance and career planning.' },
          ],
          stats: [
            { value: 12, label: 'Study destinations' },
            { value: 4, label: 'Core services' },
            { value: 1, label: 'Team, start to finish' },
          ],
        },
        {
          blockType: 'homeContact',
          eyebrow: 'Contact Us',
          heading: 'Let’s plan your journey together.',
          description: 'Share a few details and a counselor will reach out to guide you.',
          location: 'Dhaka, Bangladesh.',
          phones: [
            { number: '+88 01901-643 711', link: 'tel:+8801901643711' },
            { number: '+88 01901-643 707', link: 'tel:+8801901643707' },
          ],
          facebook: {
            label: 'Follow us on Facebook',
            url: 'https://www.facebook.com/ConfidenceGlobalEducation',
          },
          form: {
            namePlaceholder: 'Full name',
            contactPlaceholder: 'Phone or email',
            destinationPlaceholder: 'Preferred destination (optional)',
            messagePlaceholder: 'Tell us about your plans',
            buttonLabel: 'Request a consultation',
            successMessage: 'Thank you — we’ll be in touch shortly.',
          },
        },
        {
          blockType: 'homeVisit',
          eyebrow: 'Visit our office',
          heading: 'Come and meet us in person.',
          description:
            'Drop in for a free one-to-one consultation. Open the map for live directions from wherever you are.',
          address: 'NI Tower (Level-6), Plot-1, Road-10, Block-E, Banani, Dhaka 1213, Bangladesh',
          directionsButton: {
            label: 'Get directions',
            url: 'https://www.google.com/maps/dir/?api=1&destination=23.7929534,90.4066574&destination_place_id=ChIJQQYgog7HVTcRVWnMu-mZR00',
          },
          mapsButton: {
            label: 'Open in Google Maps',
            url: 'https://maps.app.goo.gl/VMbdPfqs7oAXnH2z8',
          },
          mapEmbedURL:
            'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1825.3641407185655!2d90.40575617455272!3d23.792688319789608!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755c70ea20d0641%3A0x4d479be9ccb76955!2sConfidence%20Global%20Education!5e0!3m2!1sen!2sbd!4v1796107816383!5m2!1sen!2sbd',
          mapTitle: 'Confidence Global Education office on Google Maps',
        },
        {
          blockType: 'homeOfferPopup',
          enabled: true,
          image: poster.id,
          imageAlt:
            'Study in China, 2027 intake: costs lower than Bangladesh, 100% scholarship opportunities, 99% visa ratio. Select to view the offer.',
          buttonLabel: 'View this offer',
          link: '#contact',
          delaySeconds: 5,
          mobileDelaySeconds: 9,
        },
      ],
    },
  })
  payload.logger.info('Home page created')
}

process.exit(0)
