import type { Block } from 'payload'

export const DestinationsGrid: Block = {
  slug: 'destinationsGrid',
  interfaceName: 'DestinationsGridBlock',
  labels: { singular: 'Destinations grid', plural: 'Destinations grids' },
  fields: [
    {
      name: 'showRegionFilter',
      type: 'checkbox',
      label: 'Show region filter',
      defaultValue: true,
      admin: {
        description:
          'Shows every active destination from the Destinations collection as a card, with its flag and map.',
      },
    },
    {
      type: 'row',
      fields: [
        { name: 'allLabel', type: 'text', label: 'Filter "All" label', defaultValue: 'All', admin: { width: '33%' } },
        { name: 'capitalLabel', type: 'text', defaultValue: 'Capital', admin: { width: '33%' } },
        {
          name: 'exploreLabel',
          type: 'text',
          label: 'Card button text',
          defaultValue: 'Explore',
          admin: { width: '33%', description: 'The country name is added after it.' },
        },
      ],
    },
    {
      name: 'emptyMessage',
      type: 'text',
      label: 'Text when there are no destinations',
      defaultValue: 'No destinations have been published yet.',
    },
  ],
}
