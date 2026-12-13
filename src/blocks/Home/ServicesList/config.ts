import type { Block } from 'payload'

export const ServicesList: Block = {
  slug: 'servicesList',
  interfaceName: 'ServicesListBlock',
  labels: { singular: 'Services list', plural: 'Services lists' },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'eyebrow',
          type: 'text',
          label: 'Small top text',
          admin: {
            width: '50%',
            description: 'Shows every active service from the Services collection.',
          },
        },
        { name: 'heading', type: 'text', admin: { width: '50%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'showJumpLinks',
          type: 'checkbox',
          label: 'Show quick links to each service',
          defaultValue: true,
          admin: { width: '50%' },
        },
        {
          name: 'highlightsLabel',
          type: 'text',
          label: '"What’s included" title',
          defaultValue: 'What’s included',
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'emptyMessage',
      type: 'text',
      label: 'Text when there are no services',
      defaultValue: 'Services will be listed here soon.',
    },
  ],
}
