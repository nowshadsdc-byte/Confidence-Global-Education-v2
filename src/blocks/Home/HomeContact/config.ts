import type { Block } from 'payload'

import { buttonField } from '../shared/fields'

export const HomeContact: Block = {
  slug: 'homeContact',
  interfaceName: 'HomeContactBlock',
  labels: { singular: 'Home – Contact', plural: 'Home – Contact' },
  fields: [
    { name: 'eyebrow', type: 'text', label: 'Small top text' },
    { name: 'heading', type: 'text', required: true },
    { name: 'description', type: 'textarea' },
    { name: 'location', type: 'text' },
    {
      name: 'phones',
      type: 'array',
      labels: { singular: 'Phone', plural: 'Phones' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'number', type: 'text', required: true, admin: { width: '50%' } },
            {
              name: 'link',
              type: 'text',
              admin: { width: '50%', description: 'e.g. tel:+8801901643711' },
            },
          ],
        },
      ],
    },
    buttonField('facebook', 'Facebook button'),
    {
      name: 'form',
      type: 'group',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'namePlaceholder', type: 'text', admin: { width: '50%' } },
            { name: 'contactPlaceholder', type: 'text', admin: { width: '50%' } },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'destinationPlaceholder', type: 'text', admin: { width: '50%' } },
            { name: 'messagePlaceholder', type: 'text', admin: { width: '50%' } },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'buttonLabel', type: 'text', admin: { width: '33%' } },
            { name: 'successMessage', type: 'text', admin: { width: '33%' } },
            {
              name: 'errorMessage',
              type: 'text',
              admin: { width: '33%', description: 'Shown if the message could not be sent.' },
            },
          ],
        },
      ],
    },
    {
      name: 'saveTo',
      type: 'relationship',
      relationTo: 'forms',
      label: 'Save submissions to form',
      admin: {
        description:
          'Choose a form (e.g. "Contact enquiry") to store the messages under Form Submissions. Left empty, the form only shows the thank-you message and nothing is sent.',
      },
    },
  ],
}
