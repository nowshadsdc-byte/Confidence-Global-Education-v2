/**
 * Creates the "about" page (Pages collection) from the site sections, using the text of the
 * original index.html.
 *
 * Run once with:  npx payload run src/endpoints/seed/cge/seed-about-page.ts
 *
 * Nothing is overwritten: if a page with the slug "about" exists, the script stops.
 */
import { getPayload } from 'payload'
import config from '@payload-config'

const payload = await getPayload({ config })

const existing = await payload.find({
  collection: 'pages',
  where: { slug: { equals: 'about' } },
  limit: 1,
  depth: 0,
  draft: true,
})

if (existing.docs.length) {
  payload.logger.info('About page already exists, skipped')
} else {
  await payload.create({
    collection: 'pages',
    context: { disableRevalidate: true },
    data: {
      title: 'About',
      slug: 'about',
      _status: 'published',
      hero: { type: 'none' },
      meta: {
        title: 'About Us',
        description:
          'Confidence Global Education empowers students to study abroad with expert guidance in admissions, visas, scholarships and career counseling.',
      },
      layout: [
        {
          blockType: 'pageHeader',
          eyebrow: 'About Us',
          heading: 'Confidence in every step of your global',
          headingHighlight: 'education journey.',
          description:
            'Confidence Global Education empowers students to study abroad with expert guidance in admissions, visas, scholarships and career counseling.',
          showDestinationStats: true,
          destinationsLabel: 'Study destinations',
          regionsLabel: 'Regions',
        },
        {
          blockType: 'homeAbout',
          eyebrow: 'How we work',
          heading: 'From first call to first day.',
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
          blockType: 'homeServices',
          eyebrow: 'What we do',
          heading: 'End-to-end guidance, from first call to first day.',
          source: 'collection',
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
          mapsButton: { label: 'Open in Google Maps', url: 'https://maps.app.goo.gl/VMbdPfqs7oAXnH2z8' },
          mapEmbedURL:
            'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1825.3641407185655!2d90.40575617455272!3d23.792688319789608!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755c70ea20d0641%3A0x4d479be9ccb76955!2sConfidence%20Global%20Education!5e0!3m2!1sen!2sbd!4v1796107816383!5m2!1sen!2sbd',
          mapTitle: 'Confidence Global Education office on Google Maps',
        },
      ],
    },
  })
  payload.logger.info('About page created')
}

process.exit(0)
