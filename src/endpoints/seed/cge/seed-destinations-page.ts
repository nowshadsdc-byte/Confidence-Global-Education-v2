/**
 * Creates the "destinations" page (Pages collection) with the sections of the Destinations page.
 *
 * Run once with:  npx payload run src/endpoints/seed/cge/seed-destinations-page.ts
 *
 * Nothing is overwritten: if a page with the slug "destinations" exists, the script stops.
 */
import { getPayload } from 'payload'
import config from '@payload-config'

const payload = await getPayload({ config })

const existing = await payload.find({
  collection: 'pages',
  where: { slug: { equals: 'destinations' } },
  limit: 1,
  depth: 0,
  draft: true,
})

if (existing.docs.length) {
  payload.logger.info('Destinations page already exists, skipped')
} else {
  await payload.create({
    collection: 'pages',
    context: { disableRevalidate: true },
    data: {
      title: 'Destinations',
      slug: 'destinations',
      _status: 'published',
      hero: { type: 'none' },
      meta: {
        title: 'Destinations',
        description:
          'Explore study destinations and find the right country for your goals with expert guidance in admissions, visas and scholarships.',
      },
      layout: [
        {
          blockType: 'pageHeader',
          eyebrow: 'Study destinations',
          heading: 'Where will you',
          headingHighlight: 'study next?',
          description:
            'We match every student to the right country using real admissions, visa and scholarship criteria — so your choice of destination is informed, confident and built around your goals.',
          showDestinationStats: true,
          destinationsLabel: 'Destinations',
          regionsLabel: 'Regions',
        },
        {
          blockType: 'destinationsGrid',
          showRegionFilter: true,
          allLabel: 'All',
          capitalLabel: 'Capital',
          exploreLabel: 'Explore',
          emptyMessage: 'No destinations have been published yet.',
        },
        {
          blockType: 'ctaBanner',
          eyebrow: 'Contact Us',
          heading: 'Let’s plan your journey together.',
          description: 'Share a few details and a counselor will reach out to guide you.',
          button: { label: 'Book a free consultation', url: '/#contact' },
        },
      ],
    },
  })
  payload.logger.info('Destinations page created')
}

process.exit(0)
