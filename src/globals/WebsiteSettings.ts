import type { GlobalConfig, TextFieldValidation } from 'payload'

import { revalidateWebsiteSettings } from './hooks/revalidateWebsiteSettings'

const isValidURL = (value: string | null | undefined) => {
  if (!value) return true

  if (value.startsWith('/')) return true

  try {
    const url = new URL(value)

    return ['http:', 'https:'].includes(url.protocol) || 'Enter a valid HTTP or HTTPS URL.'
  } catch {
    return 'Enter a valid HTTP or HTTPS URL.'
  }
}

const validateURL: TextFieldValidation = (value) => isValidURL(value)

const validateCustomPlatformName: TextFieldValidation = (value, { siblingData }) => {
  if (
    typeof siblingData === 'object' &&
    siblingData !== null &&
    'platform' in siblingData &&
    siblingData.platform === 'other'
  ) {
    return Boolean(value) || 'Enter a name for the custom platform.'
  }

  return true
}

const validateProfileURL: TextFieldValidation = (value) => {
  if (!value) return 'A profile URL is required.'

  return isValidURL(value)
}

export const WebsiteSettings: GlobalConfig = {
  slug: 'website-settings',
  label: 'Website Settings',
  admin: {
    group: 'Website',
    description: 'Manage the website branding, footer, contact details, and social links.',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'General Settings',
          fields: [
            {
              name: 'websiteInformation',
              type: 'group',
              label: 'Website Information',
              fields: [
                {
                  name: 'brandName',
                  type: 'text',
                  required: true,
                  admin: {
                    description: 'The brand name shown in the website header and footer.',
                  },
                },
                {
                  name: 'websiteURL',
                  type: 'text',
                  label: 'Website URL',
                  validate: validateURL,
                  admin: {
                    description: 'The canonical URL of the website.',
                  },
                },
                {
                  name: 'websiteTitle',
                  type: 'text',
                  required: true,
                  admin: {
                    description: 'The default title used for website metadata.',
                  },
                },
                {
                  name: 'websiteTagline',
                  type: 'text',
                  label: 'Website Tagline / Tag',
                },
                {
                  name: 'websiteLogo',
                  type: 'upload',
                  relationTo: 'media',
                  admin: {
                    description: 'Logo used in the website header and footer.',
                  },
                },
                {
                  name: 'favicon',
                  type: 'upload',
                  relationTo: 'media',
                },
              ],
            },
          ],
        },
        {
          label: 'Footer Settings',
          fields: [
            {
              name: 'footerContent',
              type: 'group',
              label: 'Footer Content',
              fields: [
                {
                  name: 'footerTagline',
                  type: 'textarea',
                },
                {
                  name: 'footerCopyrightText',
                  type: 'text',
                },
                {
                  name: 'footerCopyrightLink',
                  type: 'text',
                  validate: validateURL,
                },
              ],
            },
            {
              name: 'footerCredit',
              type: 'group',
              label: 'Footer Credit',
              fields: [
                {
                  name: 'footerCreditText',
                  type: 'text',
                },
                {
                  name: 'builtBy',
                  type: 'text',
                  label: 'This Website Was Built By',
                },
                {
                  name: 'footerCreditLinkText',
                  type: 'text',
                },
                {
                  name: 'footerCreditBrandName',
                  type: 'text',
                  defaultValue: 'VutuRe IT',
                },
                {
                  name: 'footerCreditURL',
                  type: 'text',
                  validate: validateURL,
                },
              ],
            },
          ],
        },
        {
          label: 'Contact Information',
          fields: [
            {
              name: 'contactDetails',
              type: 'group',
              label: 'Contact Details',
              fields: [
                {
                  name: 'emailAddress',
                  type: 'email',
                },
                {
                  name: 'officeAddress',
                  type: 'textarea',
                },
                {
                  name: 'googleMapsEmbedURL',
                  type: 'text',
                  label: 'Google Maps Embed URL',
                  validate: validateURL,
                },
                {
                  name: 'directionsURL',
                  type: 'text',
                  validate: validateURL,
                },
              ],
            },
            {
              name: 'hotlineNumbers',
              type: 'group',
              label: 'Hotline Numbers',
              fields: [
                {
                  name: 'numbers',
                  type: 'array',
                  label: 'Hotline Numbers',
                  admin: {
                    description: 'Add as many hotline numbers as needed.',
                    initCollapsed: true,
                  },
                  fields: [
                    {
                      name: 'label',
                      type: 'text',
                      required: true,
                    },
                    {
                      name: 'phoneNumber',
                      type: 'text',
                      required: true,
                    },
                    {
                      name: 'linkURL',
                      type: 'text',
                      label: 'Link URL',
                      validate: validateURL,
                    },
                    {
                      name: 'displayOrder',
                      type: 'number',
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Social Media',
          fields: [
            {
              name: 'socialMediaLinks',
              type: 'group',
              label: 'Social Media Links',
              fields: [
                {
                  name: 'accounts',
                  type: 'array',
                  label: 'Social Media Accounts',
                  admin: {
                    description: 'Add and order the social media accounts shown on the website.',
                    initCollapsed: true,
                  },
                  fields: [
                    {
                      name: 'platform',
                      type: 'select',
                      required: true,
                      options: [
                        { label: 'Facebook', value: 'facebook' },
                        { label: 'YouTube', value: 'youtube' },
                        { label: 'X (Twitter)', value: 'x' },
                        { label: 'Instagram', value: 'instagram' },
                        { label: 'LinkedIn', value: 'linkedin' },
                        { label: 'TikTok', value: 'tiktok' },
                        { label: 'WhatsApp', value: 'whatsapp' },
                        { label: 'Telegram', value: 'telegram' },
                        { label: 'Pinterest', value: 'pinterest' },
                        { label: 'Other', value: 'other' },
                      ],
                    },
                    {
                      name: 'customPlatformName',
                      type: 'text',
                      admin: {
                        condition: (_, siblingData) => siblingData?.platform === 'other',
                      },
                      validate: validateCustomPlatformName,
                    },
                    {
                      name: 'profileURL',
                      type: 'text',
                      required: true,
                      validate: validateProfileURL,
                    },
                    {
                      name: 'customIcon',
                      type: 'upload',
                      relationTo: 'media',
                      label: 'Custom Icon',
                    },
                    {
                      name: 'displayOrder',
                      type: 'number',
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
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateWebsiteSettings],
  },
}
