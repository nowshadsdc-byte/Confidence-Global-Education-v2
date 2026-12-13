import type { Block } from 'payload'

export const HomeNewsTicker: Block = {
  slug: 'homeNewsTicker',
  interfaceName: 'HomeNewsTickerBlock',
  labels: { singular: 'Home – News ticker', plural: 'Home – News ticker' },
  fields: [
    { name: 'label', type: 'text', defaultValue: 'Latest' },
    {
      name: 'items',
      type: 'array',
      labels: { singular: 'News item', plural: 'News items' },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'type',
              type: 'select',
              required: true,
              defaultValue: 'news',
              options: [
                { label: 'Offer', value: 'offer' },
                { label: 'Update', value: 'update' },
                { label: 'News', value: 'news' },
              ],
              admin: { width: '20%' },
            },
            { name: 'text', type: 'text', required: true, admin: { width: '50%' } },
            { name: 'link', type: 'text', label: 'Link URL', admin: { width: '30%' } },
          ],
        },
      ],
    },
  ],
}
