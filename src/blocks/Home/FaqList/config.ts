import type { Block } from 'payload'

export const FaqList: Block = {
  slug: 'faqList',
  interfaceName: 'FaqListBlock',
  labels: { singular: 'FAQ list', plural: 'FAQ lists' },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'showGroupLinks',
          type: 'checkbox',
          label: 'Show quick links to each group',
          defaultValue: true,
          admin: { width: '50%' },
        },
        {
          name: 'openFirst',
          type: 'checkbox',
          label: 'Open the first question',
          defaultValue: true,
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'groups',
      type: 'array',
      required: true,
      minRows: 1,
      labels: { singular: 'Group', plural: 'Groups' },
      admin: { initCollapsed: true },
      fields: [
        { name: 'title', type: 'text', required: true },
        {
          name: 'items',
          type: 'array',
          required: true,
          minRows: 1,
          labels: { singular: 'Question', plural: 'Questions' },
          admin: { initCollapsed: true },
          fields: [
            { name: 'question', type: 'text', required: true },
            {
              name: 'answer',
              type: 'textarea',
              required: true,
              admin: { description: 'Each line becomes its own paragraph.' },
            },
          ],
        },
      ],
    },
  ],
}
