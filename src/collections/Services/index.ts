import type { CollectionConfig } from 'payload'

import { slugField } from 'payload'

import { anyone } from '../../access/anyone'
import { authenticated } from '../../access/authenticated'
import { revalidateService, revalidateServiceDelete } from './hooks/revalidateService'

const hexColor = (value: unknown) =>
  !value || /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(value)) || 'Use a hex colour, e.g. #5276af'

export const Services: CollectionConfig<'services'> = {
  slug: 'services',
  labels: {
    singular: 'Service',
    plural: 'Services',
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  defaultSort: 'displayOrder',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'displayOrder', 'active', 'updatedAt'],
    description: 'Services shown on the Services page and the home page.',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            {
              name: 'summary',
              type: 'textarea',
              required: true,
              admin: { description: 'Short text shown under the service title.' },
            },
            {
              name: 'description',
              type: 'textarea',
              label: 'More details',
              admin: { description: 'Optional longer text shown below the summary.' },
            },
            {
              name: 'highlights',
              type: 'array',
              label: 'What’s included',
              labels: { singular: 'Item', plural: 'Items' },
              admin: { initCollapsed: true },
              fields: [{ name: 'label', type: 'text', required: true }],
            },
          ],
        },
        {
          label: 'Appearance',
          fields: [
            {
              name: 'color',
              type: 'text',
              label: 'Accent colour',
              defaultValue: '#5276af',
              validate: hexColor,
              admin: { description: 'Hex colour used for the card, e.g. #ff5e34.' },
            },
            {
              name: 'image',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'Optional picture shown on the service card.' },
            },
          ],
        },
      ],
    },
    {
      name: 'displayOrder',
      type: 'number',
      defaultValue: 0,
      admin: { position: 'sidebar', description: 'Lower numbers are shown first.' },
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar', description: 'Uncheck to hide this service on the website.' },
    },
    slugField({ useAsSlug: 'title' }),
  ],
  hooks: {
    afterChange: [revalidateService],
    afterDelete: [revalidateServiceDelete],
  },
}
