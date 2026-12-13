import type { Block } from 'payload'

export const HomeOfferPopup: Block = {
  slug: 'homeOfferPopup',
  interfaceName: 'HomeOfferPopupBlock',
  labels: { singular: 'Home – Offer popup', plural: 'Home – Offer popup' },
  fields: [
    {
      name: 'enabled',
      type: 'checkbox',
      defaultValue: true,
    },
    { name: 'image', type: 'upload', relationTo: 'media', required: true },
    { name: 'imageAlt', type: 'textarea', label: 'Image description (alt text)' },
    {
      type: 'row',
      fields: [
        { name: 'buttonLabel', type: 'text', admin: { width: '50%' } },
        { name: 'link', type: 'text', label: 'Link URL', admin: { width: '50%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'delaySeconds',
          type: 'number',
          label: 'Delay on desktop (seconds)',
          defaultValue: 5,
          admin: { width: '50%' },
        },
        {
          name: 'mobileDelaySeconds',
          type: 'number',
          label: 'Delay on mobile (seconds)',
          defaultValue: 9,
          admin: { width: '50%' },
        },
      ],
    },
  ],
}
