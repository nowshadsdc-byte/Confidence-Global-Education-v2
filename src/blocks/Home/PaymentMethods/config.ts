import type { Block } from 'payload'

export const PaymentMethods: Block = {
  slug: 'paymentMethods',
  interfaceName: 'PaymentMethodsBlock',
  labels: { singular: 'Payment methods', plural: 'Payment methods' },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'eyebrow', type: 'text', label: 'Small top text', admin: { width: '50%' } },
        { name: 'heading', type: 'text', admin: { width: '50%' } },
      ],
    },
    { name: 'intro', type: 'textarea', label: 'Introduction' },
    {
      name: 'methods',
      type: 'array',
      required: true,
      minRows: 1,
      labels: { singular: 'Method', plural: 'Methods' },
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text', required: true, admin: { width: '60%' } },
            {
              name: 'color',
              type: 'text',
              defaultValue: '#ff5e34',
              admin: { width: '40%', description: 'Card colour, e.g. #ff5e34' },
            },
          ],
        },
        { name: 'description', type: 'textarea' },
        {
          name: 'points',
          type: 'array',
          labels: { singular: 'Point', plural: 'Points' },
          fields: [{ name: 'label', type: 'text', required: true }],
        },
      ],
    },
    {
      type: 'group',
      name: 'notice',
      label: 'Important notice (highlighted box)',
      fields: [
        { name: 'title', type: 'text' },
        { name: 'text', type: 'textarea' },
      ],
    },
  ],
}
