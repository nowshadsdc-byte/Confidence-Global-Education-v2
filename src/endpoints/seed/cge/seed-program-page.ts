/**
 * Creates the "Program enquiry" form (Forms collection) and the "program-details" page
 * (Pages collection), which is the template of every /programs/<program> page.
 *
 * Run once with:  npx payload run src/endpoints/seed/cge/seed-program-page.ts
 *
 * Nothing is overwritten: existing documents are kept.
 */
import { getPayload } from 'payload'
import config from '@payload-config'

const payload = await getPayload({ config })

const text = (value: string) => ({
  root: {
    type: 'root',
    children: [
      {
        type: 'paragraph',
        children: [{ type: 'text', detail: 0, format: 0, mode: 'normal', style: '', text: value, version: 1 }],
        direction: 'ltr' as const,
        format: '' as const,
        indent: 0,
        textFormat: 0,
        version: 1,
      },
    ],
    direction: 'ltr' as const,
    format: '' as const,
    indent: 0,
    version: 1,
  },
})

// Form that stores the enquiries
const FORM_TITLE = 'Program enquiry'
let form = (
  await payload.find({ collection: 'forms', where: { title: { equals: FORM_TITLE } }, limit: 1, depth: 0 })
).docs[0]

if (form) {
  payload.logger.info('Program enquiry form already exists, kept')
} else {
  form = await payload.create({
    collection: 'forms',
    data: {
      title: FORM_TITLE,
      submitButtonLabel: 'Send application',
      confirmationType: 'message',
      confirmationMessage: text('Thank you — we’ll be in touch shortly.'),
      fields: [
        { blockType: 'text', name: 'fullName', label: 'Full name', required: true, width: 100 },
        { blockType: 'text', name: 'phone', label: 'Phone number', required: true, width: 100 },
        { blockType: 'email', name: 'email', label: 'Email', required: false, width: 100 },
        { blockType: 'text', name: 'program', label: 'Program', required: false, width: 100 },
        { blockType: 'textarea', name: 'message', label: 'Message', required: false, width: 100 },
      ],
    },
  })
  payload.logger.info('Program enquiry form created')
}

// Template page
const existing = await payload.find({
  collection: 'pages',
  where: { slug: { equals: 'program-details' } },
  limit: 1,
  depth: 0,
  draft: true,
})

if (existing.docs.length) {
  payload.logger.info('Program details page already exists, skipped')
} else {
  await payload.create({
    collection: 'pages',
    context: { disableRevalidate: true },
    data: {
      title: 'Program details',
      slug: 'program-details',
      _status: 'published',
      hero: { type: 'none' },
      layout: [
        {
          blockType: 'programDetails',
          applyButtonLabel: 'Apply now',
          websiteButtonLabel: 'University website',
          requirementsHeading: 'Entry requirements',
          detailsHeading: 'Program details',
        },
        {
          blockType: 'programEnquiry',
          eyebrow: 'Apply with CGE',
          heading: 'Let’s plan your journey together.',
          description: 'Share a few details and a counselor will reach out to guide you.',
          form: form.id,
          labels: {
            name: 'Full name',
            phone: 'Phone number',
            email: 'Email (optional)',
            program: 'Select a program',
            message: 'Tell us about your plans (optional)',
            button: 'Send application',
            success: 'Thank you — we’ll be in touch shortly.',
            error: 'Sorry, we couldn’t send your request. Please call +88 01901-643 711 or try again.',
          },
        },
      ],
    },
  })
  payload.logger.info('Program details page created')
}

process.exit(0)
