import type { Block } from 'payload'

import { buttonField } from '../shared/fields'

export const CtaBanner: Block = {
  slug: 'ctaBanner',
  interfaceName: 'CtaBannerBlock',
  labels: { singular: 'Call to action banner', plural: 'Call to action banners' },
  fields: [
    { name: 'eyebrow', type: 'text', label: 'Small top text' },
    { name: 'heading', type: 'text', required: true },
    { name: 'description', type: 'textarea' },
    buttonField('button', 'Button'),
  ],
}
