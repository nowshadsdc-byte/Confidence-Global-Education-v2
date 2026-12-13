import type { Block } from 'payload'

export const CourseMatcher: Block = {
  slug: 'courseMatcher',
  interfaceName: 'CourseMatcherBlock',
  labels: { singular: 'Course matcher', plural: 'Course matchers' },
  fields: [
    {
      name: 'noMatchMessage',
      type: 'text',
      label: 'Text when no program matches the filters',
      defaultValue:
        'No programs match these filters yet. Try a higher budget or lower scores, or talk to a CGE counselor.',
      admin: {
        description:
          'Shows every active program from the Programs collection with filters (country, city, university, level, field, intake, budget, CGPA, IELTS, PTE, MOI).',
      },
    },
    {
      name: 'emptyMessage',
      type: 'text',
      label: 'Text when there are no programs',
      defaultValue: 'Partner programs will be listed here soon.',
    },
  ],
}
