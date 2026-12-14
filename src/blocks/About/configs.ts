import type { Block, Field } from 'payload'

import { buttonField } from '../Home/shared/fields'

const eyebrow: Field = { name: 'eyebrow', type: 'text', label: 'Small top text' }

const headingRow: Field = {
  type: 'row',
  fields: [
    { name: 'heading', type: 'text', required: true, admin: { width: '60%' } },
    {
      name: 'headingHighlight',
      type: 'text',
      label: 'Highlighted end of heading (red)',
      admin: { width: '40%' },
    },
  ],
}

const paragraphsHint = 'Leave an empty line between paragraphs.'

export const AboutHero: Block = {
  slug: 'aboutHero',
  interfaceName: 'AboutHeroBlock',
  labels: { singular: 'About – Hero', plural: 'About – Hero' },
  fields: [
    eyebrow,
    headingRow,
    { name: 'description', type: 'textarea' },
    {
      type: 'row',
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', admin: { width: '50%' } },
        {
          name: 'tagline',
          type: 'text',
          label: 'Badge on the image',
          admin: { width: '50%', description: 'e.g. Your Dream, Our Guidance' },
        },
      ],
    },
    buttonField('primaryButton', 'Main button'),
    buttonField('secondaryButton', 'Second button'),
    {
      name: 'highlights',
      type: 'array',
      labels: { singular: 'Highlight', plural: 'Highlights' },
      maxRows: 4,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'value', type: 'text', required: true, admin: { width: '40%' } },
            { name: 'label', type: 'text', required: true, admin: { width: '60%' } },
          ],
        },
      ],
    },
  ],
}

export const AboutIntro: Block = {
  slug: 'aboutIntro',
  interfaceName: 'AboutIntroBlock',
  labels: { singular: 'About – Who we are', plural: 'About – Who we are' },
  fields: [
    eyebrow,
    headingRow,
    { name: 'body', type: 'textarea', required: true, admin: { description: paragraphsHint } },
    { name: 'image', type: 'upload', relationTo: 'media' },
    {
      name: 'values',
      type: 'array',
      labels: { singular: 'Value', plural: 'Values' },
      admin: { description: 'Short words shown as tags, e.g. Trust, Transparency.' },
      fields: [{ name: 'label', type: 'text', required: true }],
    },
  ],
}

export const AboutVisionMission: Block = {
  slug: 'aboutVisionMission',
  interfaceName: 'AboutVisionMissionBlock',
  labels: { singular: 'About – Mission & Vision', plural: 'About – Mission & Vision' },
  fields: [
    eyebrow,
    headingRow,
    {
      name: 'items',
      type: 'array',
      labels: { singular: 'Item', plural: 'Items' },
      minRows: 1,
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'title',
              type: 'text',
              required: true,
              admin: { width: '50%', description: 'e.g. Mission' },
            },
            { name: 'image', type: 'upload', relationTo: 'media', admin: { width: '50%' } },
          ],
        },
        { name: 'body', type: 'textarea', required: true, admin: { description: paragraphsHint } },
      ],
    },
  ],
}

export const AboutLeadership: Block = {
  slug: 'aboutLeadership',
  interfaceName: 'AboutLeadershipBlock',
  labels: { singular: 'About – Leadership', plural: 'About – Leadership' },
  fields: [
    eyebrow,
    headingRow,
    { name: 'description', type: 'textarea' },
    {
      name: 'leaders',
      type: 'array',
      labels: { singular: 'Leader', plural: 'Leaders' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text', required: true, admin: { width: '50%' } },
            {
              name: 'role',
              type: 'text',
              required: true,
              admin: { width: '50%', description: 'e.g. Founder & Visionary' },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'photo', type: 'upload', relationTo: 'media', admin: { width: '50%' } },
            {
              name: 'label',
              type: 'text',
              admin: { width: '50%', description: 'e.g. Message from the Founder' },
            },
          ],
        },
        {
          name: 'quote',
          type: 'textarea',
          admin: { description: 'A short line from the message, shown large.' },
        },
        {
          name: 'message',
          type: 'textarea',
          admin: {
            description: `${paragraphsHint} The first paragraph is always shown; the rest opens with “Read the full message”.`,
          },
        },
      ],
    },
    {
      name: 'readMoreLabel',
      type: 'text',
      defaultValue: 'Read the full message',
      label: 'Button text to open the full message',
    },
  ],
}

export const aboutServiceIcons = [
  { label: 'Graduation cap', value: 'cap' },
  { label: 'Application', value: 'application' },
  { label: 'Scholarship', value: 'scholarship' },
  { label: 'Visa / passport', value: 'visa' },
  { label: 'Plane', value: 'plane' },
  { label: 'Support', value: 'support' },
  { label: 'Globe', value: 'globe' },
  { label: 'Chat', value: 'chat' },
]

export const AboutWhatWeDo: Block = {
  slug: 'aboutWhatWeDo',
  interfaceName: 'AboutWhatWeDoBlock',
  labels: { singular: 'About – What we do', plural: 'About – What we do' },
  fields: [
    eyebrow,
    headingRow,
    { name: 'body', type: 'textarea', admin: { description: paragraphsHint } },
    {
      name: 'services',
      type: 'array',
      labels: { singular: 'Service', plural: 'Services' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'title', type: 'text', required: true, admin: { width: '60%' } },
            {
              name: 'icon',
              type: 'select',
              options: aboutServiceIcons,
              defaultValue: 'cap',
              admin: { width: '40%' },
            },
          ],
        },
        { name: 'description', type: 'textarea' },
      ],
    },
  ],
}

export const AboutTeam: Block = {
  slug: 'aboutTeam',
  interfaceName: 'AboutTeamBlock',
  labels: { singular: 'About – Team', plural: 'About – Team' },
  fields: [
    eyebrow,
    headingRow,
    { name: 'description', type: 'textarea' },
    {
      name: 'members',
      type: 'array',
      labels: { singular: 'Team member', plural: 'Team members' },
      admin: {
        description: 'Add as many people as you like and drag to change their order.',
        initCollapsed: true,
        components: { RowLabel: '@/blocks/About/TeamRowLabel#TeamRowLabel' },
      },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text', required: true, admin: { width: '50%' } },
            { name: 'jobTitle', type: 'text', required: true, admin: { width: '50%' } },
          ],
        },
        {
          name: 'photo',
          type: 'upload',
          relationTo: 'media',
          admin: { description: 'A portrait photo works best (about 4:5).' },
        },
      ],
    },
  ],
}

export const aboutSocialPlatforms = [
  { label: 'Facebook', value: 'facebook' },
  { label: 'LinkedIn', value: 'linkedin' },
  { label: 'Instagram', value: 'instagram' },
  { label: 'YouTube', value: 'youtube' },
  { label: 'WhatsApp', value: 'whatsapp' },
  { label: 'X / Twitter', value: 'x' },
]

export const AboutContact: Block = {
  slug: 'aboutContact',
  interfaceName: 'AboutContactBlock',
  labels: { singular: 'About – Contact', plural: 'About – Contact' },
  fields: [
    eyebrow,
    headingRow,
    { name: 'description', type: 'textarea' },
    { name: 'address', type: 'textarea' },
    buttonField('directions', 'Directions link (under the address)'),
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
    {
      name: 'emails',
      type: 'array',
      labels: { singular: 'Email', plural: 'Emails' },
      fields: [{ name: 'email', type: 'email', required: true }],
    },
    {
      name: 'websites',
      type: 'array',
      labels: { singular: 'Website', plural: 'Websites' },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'label',
              type: 'text',
              required: true,
              admin: { width: '50%', description: 'e.g. confidenceglobaledu.com' },
            },
            { name: 'url', type: 'text', required: true, label: 'URL', admin: { width: '50%' } },
          ],
        },
      ],
    },
    {
      name: 'socials',
      type: 'array',
      labels: { singular: 'Social link', plural: 'Social links' },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'platform',
              type: 'select',
              required: true,
              options: aboutSocialPlatforms,
              admin: { width: '30%' },
            },
            { name: 'url', type: 'text', required: true, label: 'URL', admin: { width: '70%' } },
          ],
        },
      ],
    },
    {
      name: 'showForm',
      type: 'checkbox',
      label: 'Show the consultation form',
      defaultValue: true,
    },
    {
      name: 'form',
      type: 'group',
      admin: { condition: (_, siblingData) => Boolean(siblingData?.showForm) },
      fields: [
        { name: 'title', type: 'text', label: 'Form title' },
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
            { name: 'errorMessage', type: 'text', admin: { width: '33%' } },
          ],
        },
        {
          name: 'saveTo',
          type: 'relationship',
          relationTo: 'forms',
          label: 'Save submissions to form',
          admin: {
            description:
              'Choose a form (e.g. "Contact enquiry") to store the messages under Form Submissions. Left empty, the form only shows the thank-you message.',
          },
        },
      ],
    },
  ],
}

/** The About page sections, in their order on the page. */
export const aboutBlocks: Block[] = [
  AboutHero,
  AboutIntro,
  AboutVisionMission,
  AboutLeadership,
  AboutWhatWeDo,
  AboutTeam,
  AboutContact,
]
