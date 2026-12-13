import type { Block } from 'payload'

import { policyEditor } from '../shared/policyEditor'

export const PolicyContent: Block = {
  slug: 'policyContent',
  interfaceName: 'PolicyContentBlock',
  labels: { singular: 'Policy / text sections', plural: 'Policy / text sections' },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'lastUpdatedLabel',
          type: 'text',
          label: '"Last updated" text',
          defaultValue: 'Last updated',
          admin: { width: '50%' },
        },
        {
          name: 'lastUpdated',
          type: 'date',
          label: 'Last updated on',
          admin: {
            width: '50%',
            date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMMM yyyy' },
            description: 'Leave empty to hide.',
          },
        },
      ],
    },
    { name: 'intro', type: 'textarea', label: 'Introduction' },
    {
      type: 'row',
      fields: [
        {
          name: 'showContents',
          type: 'checkbox',
          label: 'Show a list of the sections (table of contents)',
          defaultValue: true,
          admin: { width: '50%' },
        },
        {
          name: 'contentsLabel',
          type: 'text',
          label: 'Title of the list',
          defaultValue: 'On this page',
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'sections',
      type: 'array',
      required: true,
      minRows: 1,
      labels: { singular: 'Section', plural: 'Sections' },
      admin: { initCollapsed: true },
      fields: [
        { name: 'heading', type: 'text', required: true },
        { name: 'body', type: 'richText', editor: policyEditor },
      ],
    },
  ],
}
