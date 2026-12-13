import type { GlobalConfig } from 'payload'
import type { Footer as FooterData } from '@/payload-types'

import { validateWebURL } from '@/fields/validateWebURL'
import { revalidateFooter } from './hooks/revalidateFooter'

export const defaultFooterData = {
  footerBrand: {
    socialMediaLinks: [
      {
        platform: 'facebook',
        label: 'Facebook',
        url: 'https://www.facebook.com/ConfidenceGlobalEducation',
        openInNewTab: true,
        active: true,
      },
    ],
  },
  footerColumns: [
    {
      columnTitle: 'Website',
      links: [
        { label: 'Landing', url: '#top', active: true },
        { label: 'Destinations', url: '#destinations', active: true },
        { label: 'Course Finder', url: '#finder', active: true },
        { label: 'About Us', url: '#about', active: true },
        { label: 'Offers', url: '#offer', active: true },
        { label: 'Contact Us', url: '#contact', active: true },
      ],
    },
    {
      columnTitle: 'Services',
      links: [
        { label: 'Admissions', url: '#services', active: true },
        { label: 'Visa Support', url: '#services', active: true },
        { label: 'Scholarships', url: '#services', active: true },
        { label: 'Career Counseling', url: '#services', active: true },
      ],
    },
    {
      columnTitle: 'Destinations',
      links: [],
      destinationPages: [],
    },
  ],
  footerCopyright: {
    copyrightText: 'Confidence Global Education. All rights reserved.',
    useCurrentYear: true,
    builtByText: 'This website was built by',
    creditBrandName: 'VutuRe IT',
    creditURL: 'https://www.vutureit.com',
  },
} satisfies Omit<FooterData, 'id' | 'createdAt' | 'updatedAt'>

export const Footer: GlobalConfig = {
  slug: 'footer',
  label: 'Footer',
  admin: {
    group: 'Website',
    description: 'Manage footer branding, social links, navigation columns, and credits.',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Footer Brand',
          fields: [
            {
              name: 'footerBrand',
              type: 'group',
              label: 'Footer Brand',
              fields: [
                {
                  name: 'footerLogo',
                  type: 'upload',
                  relationTo: 'media',
                },
                {
                  name: 'socialMediaLinks',
                  type: 'array',
                  label: 'Social Media Links',
                  defaultValue: defaultFooterData.footerBrand.socialMediaLinks,
                  admin: {
                    initCollapsed: true,
                  },
                  fields: [
                    {
                      name: 'platform',
                      type: 'select',
                      required: true,
                      options: [
                        { label: 'Facebook', value: 'facebook' },
                        { label: 'Instagram', value: 'instagram' },
                        { label: 'YouTube', value: 'youtube' },
                        { label: 'LinkedIn', value: 'linkedin' },
                        { label: 'WhatsApp', value: 'whatsapp' },
                        { label: 'X (Twitter)', value: 'x' },
                        { label: 'TikTok', value: 'tiktok' },
                        { label: 'Other', value: 'other' },
                      ],
                    },
                    {
                      name: 'label',
                      type: 'text',
                      required: true,
                    },
                    {
                      name: 'url',
                      type: 'text',
                      label: 'URL',
                      required: true,
                      validate: validateWebURL,
                    },
                    {
                      name: 'icon',
                      type: 'upload',
                      relationTo: 'media',
                    },
                    {
                      name: 'openInNewTab',
                      type: 'checkbox',
                      label: 'Open in New Tab',
                      defaultValue: false,
                    },
                    {
                      name: 'active',
                      type: 'checkbox',
                      defaultValue: true,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Footer Navigation',
          fields: [
            {
              name: 'footerColumns',
              type: 'array',
              label: 'Footer Columns',
              defaultValue: defaultFooterData.footerColumns,
              admin: {
                initCollapsed: true,
                components: {
                  RowLabel: '@/Footer/RowLabel#RowLabel',
                },
              },
              fields: [
                {
                  name: 'columnTitle',
                  type: 'text',
                  label: 'Column Title',
                  required: true,
                },
                {
                  name: 'links',
                  type: 'array',
                  label: 'Links',
                  admin: {
                    initCollapsed: true,
                  },
                  fields: [
                    {
                      name: 'label',
                      type: 'text',
                      required: true,
                    },
                    {
                      name: 'url',
                      type: 'text',
                      label: 'URL',
                      required: true,
                      validate: validateWebURL,
                    },
                    {
                      name: 'active',
                      type: 'checkbox',
                      defaultValue: true,
                    },
                  ],
                },
                {
                  name: 'destinationPages',
                  type: 'relationship',
                  relationTo: 'pages',
                  hasMany: true,
                  label: 'Destination Pages',
                  filterOptions: {
                    _status: {
                      equals: 'published',
                    },
                  },
                  admin: {
                    condition: (_, siblingData) =>
                      siblingData?.columnTitle?.toLowerCase() === 'destinations',
                    description: 'Select published Payload pages to show as destination links.',
                  },
                },
              ],
            },
          ],
        },
        {
          label: 'Copyright & Credit',
          fields: [
            {
              name: 'footerCopyright',
              type: 'group',
              label: 'Footer Copyright',
              fields: [
                {
                  name: 'copyrightText',
                  type: 'text',
                  label: 'Copyright Text',
                  defaultValue: defaultFooterData.footerCopyright.copyrightText,
                },
                {
                  name: 'useCurrentYear',
                  type: 'checkbox',
                  label: 'Use Current Year',
                  defaultValue: true,
                },
                {
                  name: 'copyrightYear',
                  type: 'number',
                  label: 'Copyright Year',
                  admin: {
                    condition: (_, siblingData) => siblingData?.useCurrentYear === false,
                  },
                },
                {
                  name: 'footerCreditText',
                  type: 'text',
                  label: 'Footer Credit Text',
                },
                {
                  name: 'builtByText',
                  type: 'text',
                  label: 'Built By Text',
                  defaultValue: defaultFooterData.footerCopyright.builtByText,
                },
                {
                  name: 'creditBrandName',
                  type: 'text',
                  label: 'Credit Brand Name',
                  defaultValue: 'VutuRe IT',
                },
                {
                  name: 'creditURL',
                  type: 'text',
                  label: 'Credit URL',
                  defaultValue: defaultFooterData.footerCopyright.creditURL,
                  validate: validateWebURL,
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateFooter],
  },
}
