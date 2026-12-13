import type { Block } from 'payload'

export const ProgramDetails: Block = {
  slug: 'programDetails',
  interfaceName: 'ProgramDetailsBlock',
  labels: { singular: 'Program details', plural: 'Program details' },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'applyButtonLabel',
          type: 'text',
          defaultValue: 'Apply now',
          admin: {
            width: '50%',
            description:
              'Use this block on the "Program details" page. It shows the program being viewed, taken from the Programs collection.',
          },
        },
        {
          name: 'websiteButtonLabel',
          type: 'text',
          label: 'University website button',
          defaultValue: 'University website',
          admin: { width: '50%', description: 'Shown only when the program has an apply URL.' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'requirementsHeading',
          type: 'text',
          defaultValue: 'Entry requirements',
          admin: { width: '50%' },
        },
        {
          name: 'detailsHeading',
          type: 'text',
          defaultValue: 'Program details',
          admin: { width: '50%' },
        },
      ],
    },
  ],
}
