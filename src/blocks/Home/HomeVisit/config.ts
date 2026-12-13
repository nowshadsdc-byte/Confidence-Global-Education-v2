import type { Block } from 'payload'

import { buttonField } from '../shared/fields'

export const HomeVisit: Block = {
  slug: 'homeVisit',
  interfaceName: 'HomeVisitBlock',
  labels: { singular: 'Home – Visit our office', plural: 'Home – Visit our office' },
  fields: [
    { name: 'eyebrow', type: 'text', label: 'Small top text' },
    { name: 'heading', type: 'text', required: true },
    { name: 'description', type: 'textarea' },
    { name: 'address', type: 'textarea' },
    buttonField('directionsButton', 'Directions button'),
    buttonField('mapsButton', 'Google Maps button'),
    { name: 'mapEmbedURL', type: 'text', label: 'Google Maps embed URL' },
    { name: 'mapTitle', type: 'text', label: 'Map title (for screen readers)' },
  ],
}
