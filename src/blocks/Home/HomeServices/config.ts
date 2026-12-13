import type { Block } from 'payload'

export const HomeServices: Block = {
  slug: 'homeServices',
  interfaceName: 'HomeServicesBlock',
  labels: { singular: 'Home – Services', plural: 'Home – Services' },
  fields: [
    { name: 'eyebrow', type: 'text', label: 'Small top text' },
    { name: 'heading', type: 'text', required: true },
    {
      name: 'source',
      type: 'radio',
      label: 'Load services from',
      defaultValue: 'collection',
      options: [
        { label: 'Services collection', value: 'collection' },
        { label: 'Manual list below', value: 'manual' },
      ],
      admin: {
        layout: 'horizontal',
        description:
          'With "Services collection", the active services are shown in their display order (edit them under Collections → Services).',
      },
    },
    {
      name: 'services',
      type: 'array',
      labels: { singular: 'Service', plural: 'Services' },
      admin: {
        condition: (_, siblingData) => siblingData?.source === 'manual',
      },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'title', type: 'text', required: true, admin: { width: '60%' } },
            {
              name: 'color',
              type: 'text',
              admin: { width: '40%', description: 'Accent colour, e.g. #ff5e34' },
            },
          ],
        },
        { name: 'description', type: 'textarea' },
        {
          name: 'chips',
          type: 'array',
          labels: { singular: 'Chip', plural: 'Chips' },
          fields: [{ name: 'label', type: 'text', required: true }],
        },
      ],
    },
  ],
}
