/**
 * Seeds the Services collection with the services of the original site and creates the
 * "services" page (Pages collection).
 *
 * Run once with:  npx payload run src/endpoints/seed/cge/seed-services.ts
 *
 * Nothing is overwritten: services are only added when the collection is empty, and the page
 * only when no page with the slug "services" exists.
 */
import { getPayload } from 'payload'
import config from '@payload-config'

const payload = await getPayload({ config })
const context = { disableRevalidate: true }

// Services (text from the original index.html)
const services = [
  {
    title: 'Admissions',
    color: '#ff5e34',
    summary:
      'Course and university shortlisting, application strategy, statements of purpose and documents — handled with care.',
    highlights: ['Shortlisting', 'Applications', 'SOP & CV', 'Offer tracking'],
  },
  {
    title: 'Visa Support',
    color: '#5276af',
    summary:
      'Clear checklists, document review and interview preparation so your visa file is complete and your confidence is high.',
    highlights: ['Checklists', 'Document review', 'Interview prep'],
  },
  {
    title: 'Scholarships',
    color: '#889f46',
    summary:
      'We help you find funding you may qualify for and present the strongest possible case for it.',
    highlights: ['Scholarship search', 'Eligibility check', 'Applications'],
  },
  {
    title: 'Career Counseling',
    color: '#f6b825',
    summary:
      'Choose a course with a future in mind — from aligning your interests to graduate outcomes and work pathways.',
    highlights: ['Course matching', 'Career pathways', 'Pre-departure'],
  },
]

const count = await payload.count({ collection: 'services' })
if (count.totalDocs > 0) {
  payload.logger.info(`Services already exist (${count.totalDocs}), skipped`)
} else {
  for (const [i, s] of services.entries()) {
    await payload.create({
      collection: 'services',
      context,
      data: {
        title: s.title,
        slug: s.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        summary: s.summary,
        color: s.color,
        highlights: s.highlights.map((label) => ({ label })),
        displayOrder: i + 1,
        active: true,
      },
    })
  }
  payload.logger.info(`Services created: ${services.length}`)
}

// Page
const existing = await payload.find({
  collection: 'pages',
  where: { slug: { equals: 'services' } },
  limit: 1,
  depth: 0,
  draft: true,
})

if (existing.docs.length) {
  payload.logger.info('Services page already exists, skipped')
} else {
  await payload.create({
    collection: 'pages',
    context,
    data: {
      title: 'Services',
      slug: 'services',
      _status: 'published',
      hero: { type: 'none' },
      meta: {
        title: 'Services',
        description:
          'Expert guidance in admissions, visas, scholarships and career counseling — from first call to first day.',
      },
      layout: [
        {
          blockType: 'pageHeader',
          eyebrow: 'What we do',
          heading: 'End-to-end guidance, from first call to',
          headingHighlight: 'first day.',
          description:
            'Confidence Global Education empowers students to study abroad with expert guidance in admissions, visas, scholarships and career counseling.',
          showDestinationStats: false,
        },
        {
          blockType: 'servicesList',
          showJumpLinks: true,
          highlightsLabel: 'What’s included',
          emptyMessage: 'Services will be listed here soon.',
        },
        {
          blockType: 'homeAbout',
          eyebrow: 'How it works',
          heading: 'Confidence in every step of your global education journey.',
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
          blockType: 'ctaBanner',
          eyebrow: 'Contact Us',
          heading: 'Let’s plan your journey together.',
          description: 'Share a few details and a counselor will reach out to guide you.',
          button: { label: 'Book a free consultation', url: '/#contact' },
        },
      ],
    },
  })
  payload.logger.info('Services page created')
}

process.exit(0)
