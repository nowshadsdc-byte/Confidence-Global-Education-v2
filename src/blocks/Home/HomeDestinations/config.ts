import type { Block } from 'payload'

export const HomeDestinations: Block = {
  slug: 'homeDestinations',
  interfaceName: 'HomeDestinationsBlock',
  labels: { singular: 'Home – Destinations', plural: 'Home – Destinations' },
  fields: [
    {
      name: 'heading',
      type: 'text',
      required: true,
      admin: {
        description:
          'Countries are managed in the Destinations collection (active ones are shown, in display order).',
      },
    },
    { name: 'description', type: 'textarea' },
    {
      name: 'globeHint',
      type: 'text',
      label: 'Text under the globe',
    },
    {
      name: 'exploreLabel',
      type: 'text',
      label: 'Card button text',
      defaultValue: 'Explore',
      admin: { description: 'The country name is added after this text.' },
    },
    {
      name: 'capitalLabel',
      type: 'text',
      defaultValue: 'Capital',
    },
  ],
}
