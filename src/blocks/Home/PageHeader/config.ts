import type { Block } from 'payload'

export const PageHeader: Block = {
  slug: 'pageHeader',
  interfaceName: 'PageHeaderBlock',
  labels: { singular: 'Page header', plural: 'Page headers' },
  fields: [
    { name: 'eyebrow', type: 'text', label: 'Small top text' },
    {
      type: 'row',
      fields: [
        { name: 'heading', type: 'text', required: true, admin: { width: '60%' } },
        {
          name: 'headingHighlight',
          type: 'text',
          label: 'Highlighted end of heading (red)',
          admin: { width: '40%' },
        },
      ],
    },
    { name: 'description', type: 'textarea' },
    {
      name: 'showDestinationStats',
      type: 'checkbox',
      label: 'Show number of destinations and regions',
      defaultValue: true,
      admin: { description: 'The numbers are counted from the Destinations collection.' },
    },
    {
      type: 'row',
      admin: { condition: (_, siblingData) => Boolean(siblingData?.showDestinationStats) },
      fields: [
        {
          name: 'destinationsLabel',
          type: 'text',
          defaultValue: 'Destinations',
          admin: { width: '50%' },
        },
        { name: 'regionsLabel', type: 'text', defaultValue: 'Regions', admin: { width: '50%' } },
      ],
    },
  ],
}
