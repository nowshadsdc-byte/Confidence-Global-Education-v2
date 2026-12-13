/**
 * Creates the "Contact enquiry" form (Forms collection) and the "contact-us" page
 * (Pages collection), using the text of the original index.html.
 *
 * Run once with:  npx payload run src/endpoints/seed/cge/seed-contact-page.ts
 *
 * Nothing is overwritten: existing documents are kept.
 */
import { getPayload } from 'payload'
import config from '@payload-config'

const payload = await getPayload({ config })

const richText = (value: string) => ({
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

// Form that stores the messages
const FORM_TITLE = 'Contact enquiry'
let form = (
  await payload.find({ collection: 'forms', where: { title: { equals: FORM_TITLE } }, limit: 1, depth: 0 })
).docs[0]

if (form) {
  payload.logger.info('Contact enquiry form already exists, kept')
} else {
  form = await payload.create({
    collection: 'forms',
    data: {
      title: FORM_TITLE,
      submitButtonLabel: 'Request a consultation',
      confirmationType: 'message',
      confirmationMessage: richText('Thank you — we’ll be in touch shortly.'),
      fields: [
        { blockType: 'text', name: 'name', label: 'Full name', required: true, width: 100 },
        { blockType: 'text', name: 'contact', label: 'Phone or email', required: true, width: 100 },
        { blockType: 'text', name: 'destination', label: 'Preferred destination', required: false, width: 100 },
        { blockType: 'textarea', name: 'message', label: 'Message', required: false, width: 100 },
      ],
    },
  })
  payload.logger.info('Contact enquiry form created')
}

// Page
const existing = await payload.find({
  collection: 'pages',
  where: { slug: { equals: 'contact-us' } },
  limit: 1,
  depth: 0,
  draft: true,
})

if (existing.docs.length) {
  payload.logger.info('Contact Us page already exists, skipped')
} else {
  await payload.create({
    collection: 'pages',
    context: { disableRevalidate: true },
    data: {
      title: 'Contact Us',
      slug: 'contact-us',
      _status: 'published',
      hero: { type: 'none' },
      meta: {
        title: 'Contact Us',
        description:
          'Share a few details and a counselor will reach out to guide you. Visit our office in Banani, Dhaka for a free one-to-one consultation.',
      },
      layout: [
        {
          blockType: 'pageHeader',
          eyebrow: 'Contact Us',
          heading: 'Let’s plan your journey',
          headingHighlight: 'together.',
          description:
            'Share a few details and a counselor will reach out to guide you — or drop in for a free one-to-one consultation.',
          showDestinationStats: false,
        },
        {
          blockType: 'homeContact',
          eyebrow: 'Send a message',
          heading: 'Talk to a counselor.',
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
            errorMessage:
              'Sorry, we couldn’t send your request. Please call +88 01901-643 711 or try again.',
          },
          saveTo: form.id,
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
          mapsButton: { label: 'Open in Google Maps', url: 'https://maps.app.goo.gl/VMbdPfqs7oAXnH2z8' },
          mapEmbedURL:
            'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1825.3641407185655!2d90.40575617455272!3d23.792688319789608!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755c70ea20d0641%3A0x4d479be9ccb76955!2sConfidence%20Global%20Education!5e0!3m2!1sen!2sbd!4v1796107816383!5m2!1sen!2sbd',
          mapTitle: 'Confidence Global Education office on Google Maps',
        },
      ],
    },
  })
  payload.logger.info('Contact Us page created')
}

process.exit(0)
