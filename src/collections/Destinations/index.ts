import type { CollectionConfig } from 'payload'

import { slugField } from 'payload'

import { anyone } from '../../access/anyone'
import { authenticated } from '../../access/authenticated'
import { bulkEndpoints } from '../../bulk/endpoints'
import { revalidateDestination, revalidateDestinationDelete } from './hooks/revalidateDestination'

export const Destinations: CollectionConfig<'destinations'> = {
  slug: 'destinations',
  labels: {
    singular: 'Destination',
    plural: 'Destinations',
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  defaultPopulate: {
    name: true,
    slug: true,
  },
  defaultSort: 'displayOrder',
  admin: {
    components: {
      // Bulk CSV download / upload above the list.
      beforeListTable: [
        { path: '@/bulk/admin/BulkImportBar#BulkImportBar', clientProps: { slug: 'destinations' } },
      ],
    },
    useAsTitle: 'name',
    defaultColumns: ['name', 'region', 'capital', 'displayOrder', 'active'],
  },
  endpoints: bulkEndpoints('destinations'),
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'General',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'region',
                  type: 'text',
                  admin: {
                    description: 'Shown as the small label on the destination card, e.g. "Europe".',
                    width: '33%',
                  },
                },
                {
                  name: 'capital',
                  type: 'text',
                  admin: { width: '33%' },
                },
                {
                  name: 'language',
                  type: 'text',
                  admin: { width: '33%' },
                },
              ],
            },
            {
              name: 'cardDescription',
              type: 'textarea',
              label: 'Card description (culture)',
              admin: {
                description: 'Text shown on the home page destination card.',
              },
            },
            {
              name: 'photo',
              type: 'upload',
              relationTo: 'media',
              label: 'Card photo (optional)',
              admin: {
                description:
                  'If set, this photo is shown on the card instead of the drawn country map.',
              },
            },
          ],
        },
        {
          label: 'Destination Details',
          fields: [
            {
              name: 'about',
              type: 'textarea',
              admin: {
                description: 'Introduction text about studying in this country.',
              },
            },
            {
              name: 'whyStudy',
              type: 'array',
              label: 'Why study here',
              labels: { singular: 'Point', plural: 'Points' },
              fields: [
                {
                  name: 'point',
                  type: 'text',
                  required: true,
                },
              ],
            },
          ],
        },
        {
          label: 'Universities',
          fields: [
            {
              name: 'universities',
              type: 'join',
              collection: 'universities',
              on: 'country',
              admin: {
                defaultColumns: ['name', 'city', 'updatedAt'],
              },
            },
          ],
        },
        {
          label: 'Flag & Map',
          fields: [
            {
              name: 'flagImage',
              type: 'upload',
              relationTo: 'media',
              admin: {
                description: 'Optional flag image. If empty, the SVG flag code below is used.',
              },
            },
            {
              name: 'flagSvg',
              type: 'code',
              label: 'Flag SVG code',
              admin: {
                language: 'html',
                description: 'Inner SVG markup for a 60 × 40 viewBox.',
              },
            },
            {
              name: 'mapName',
              type: 'text',
              admin: {
                description:
                  'Country name as used by the world map on the globe (usually the same as the name).',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'longitude',
                  type: 'number',
                  admin: {
                    description: 'Capital longitude (map pin).',
                    width: '50%',
                  },
                },
                {
                  name: 'latitude',
                  type: 'number',
                  admin: {
                    description: 'Capital latitude (map pin).',
                    width: '50%',
                  },
                },
              ],
            },
            {
              name: 'mapBounds',
              type: 'group',
              admin: {
                description: 'Area shown on the card map (longitude / latitude).',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'west', type: 'number', admin: { width: '25%' } },
                    { name: 'south', type: 'number', admin: { width: '25%' } },
                    { name: 'east', type: 'number', admin: { width: '25%' } },
                    { name: 'north', type: 'number', admin: { width: '25%' } },
                  ],
                },
              ],
            },
            {
              name: 'cardColors',
              type: 'group',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'start',
                      type: 'text',
                      admin: { description: 'Hex colour, e.g. #3b5bdb', width: '50%' },
                    },
                    {
                      name: 'end',
                      type: 'text',
                      admin: { description: 'Hex colour, e.g. #7048e8', width: '50%' },
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'displayOrder',
      type: 'number',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        position: 'sidebar',
        description: 'Uncheck to hide this destination on the website.',
      },
    },
    slugField({ useAsSlug: 'name' }),
  ],
  hooks: {
    afterChange: [revalidateDestination],
    afterDelete: [revalidateDestinationDelete],
  },
}
