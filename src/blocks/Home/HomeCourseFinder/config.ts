import type { Block } from 'payload'

export const HomeCourseFinder: Block = {
  slug: 'homeCourseFinder',
  interfaceName: 'HomeCourseFinderBlock',
  labels: { singular: 'Home – Course finder', plural: 'Home – Course finder' },
  fields: [
    { name: 'eyebrow', type: 'text', label: 'Small top text' },
    { name: 'heading', type: 'text', required: true },
    { name: 'description', type: 'textarea' },
    {
      name: 'destinationPlaceholder',
      type: 'text',
      defaultValue: 'Any destination',
      admin: { description: 'First option of the destination list. Countries come from Destinations.' },
    },
    {
      name: 'levels',
      type: 'array',
      labels: { singular: 'Level', plural: 'Levels' },
      fields: [{ name: 'label', type: 'text', required: true }],
    },
    {
      name: 'defaultLevel',
      type: 'text',
      admin: { description: 'Level selected by default (must match one of the levels above).' },
    },
    {
      name: 'fields',
      type: 'array',
      label: 'Fields of study',
      labels: { singular: 'Field', plural: 'Fields' },
      fields: [{ name: 'label', type: 'text', required: true }],
    },
    { name: 'buttonLabel', type: 'text' },
    {
      name: 'submitURL',
      type: 'text',
      label: 'Submit URL',
      admin: {
        description:
          'Where the form goes. The selected country, level and field are added as query parameters (country, level, field).',
      },
    },
  ],
}
