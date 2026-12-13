import type { Block } from 'payload'

import { buttonField } from '../shared/fields'

export const HomeHero: Block = {
  slug: 'homeHero',
  interfaceName: 'HomeHeroBlock',
  labels: { singular: 'Home – Hero', plural: 'Home – Hero' },
  fields: [
    { name: 'eyebrow', type: 'text', label: 'Small top text' },
    {
      type: 'row',
      fields: [
        { name: 'heading', type: 'text', required: true, admin: { width: '60%' } },
        {
          name: 'headingHighlight',
          type: 'text',
          label: 'Heading highlight',
          admin: { width: '40%', description: 'Shown in red at the end of the heading.' },
        },
      ],
    },
    { name: 'description', type: 'textarea' },
    buttonField('primaryButton', 'Primary button'),
    buttonField('secondaryButton', 'Secondary button'),
    {
      name: 'tags',
      type: 'array',
      labels: { singular: 'Tag', plural: 'Tags' },
      fields: [{ name: 'label', type: 'text', required: true }],
    },
    {
      name: 'globeHint',
      type: 'text',
      label: 'Text under the globe',
    },
  ],
}
