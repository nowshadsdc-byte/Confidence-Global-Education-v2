/**
 * Creates the "course-match" page (Pages collection) with the course matcher from the original
 * site (index.html#match), and points the Home "Course finder" form to it.
 *
 * Run once with:  npx payload run src/endpoints/seed/cge/seed-course-match-page.ts
 *
 * Nothing is overwritten: the page is only created when no page with the slug "course-match"
 * exists, and the Home finder is only changed while its Submit URL is still the seeded "#contact".
 */
import { getPayload } from 'payload'
import config from '@payload-config'

const payload = await getPayload({ config })
const context = { disableRevalidate: true }

// Page
const existing = await payload.find({
  collection: 'pages',
  where: { slug: { equals: 'course-match' } },
  limit: 1,
  depth: 0,
  draft: true,
})

if (existing.docs.length) {
  payload.logger.info('Course Match page already exists, skipped')
} else {
  await payload.create({
    collection: 'pages',
    context,
    data: {
      title: 'Course Match',
      slug: 'course-match',
      _status: 'published',
      hero: { type: 'none' },
      meta: {
        title: 'Course Match',
        description:
          'Filter every partner program by budget, CGPA, IELTS, PTE, MOI, country, city and more.',
      },
      layout: [
        {
          blockType: 'pageHeader',
          eyebrow: 'Course Matcher',
          heading: 'Match yourself with the',
          headingHighlight: 'right course.',
          description:
            'Filter every partner program by budget, CGPA, IELTS, PTE, MOI, country, city and more.',
          showDestinationStats: false,
        },
        {
          blockType: 'courseMatcher',
          noMatchMessage:
            'No programs match these filters yet. Try a higher budget or lower scores, or talk to a CGE counselor.',
          emptyMessage: 'Partner programs will be listed here soon.',
        },
      ],
    },
  })
  payload.logger.info('Course Match page created')
}

// Home course finder → Course Match page (like "#match" in the original site)
const home = await payload.find({
  collection: 'pages',
  where: { slug: { equals: 'home' } },
  limit: 1,
  depth: 0,
})
const homeDoc = home.docs[0]
const finder = homeDoc?.layout?.find((b) => b.blockType === 'homeCourseFinder')

if (finder && finder.blockType === 'homeCourseFinder' && finder.submitURL === '#contact') {
  await payload.update({
    collection: 'pages',
    id: homeDoc.id,
    context,
    depth: 0,
    data: {
      _status: 'published',
      layout: homeDoc.layout?.map((b) =>
        b.id === finder.id ? { ...b, submitURL: '/course-match' } : b,
      ),
    },
  })
  payload.logger.info('Home course finder now opens /course-match')
} else {
  payload.logger.info('Home course finder left unchanged')
}

process.exit(0)
