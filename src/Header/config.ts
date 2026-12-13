import type { GlobalConfig } from 'payload'
import type { Header as HeaderData } from '@/payload-types'

import { validateWebURL } from '@/fields/validateWebURL'
import { revalidateHeader } from './hooks/revalidateHeader'

export const defaultHeaderData = {
  brand: {
    brandName: 'Confidence Global Education',
    logoLink: '#top',
  },
  navigation: {
    items: [
      { label: 'Destinations', url: '#destinations', displayOrder: 1, active: true },
      { label: 'Services', url: '#services', displayOrder: 2, active: true },
      { label: 'Fields', url: '#finder', displayOrder: 3, active: true },
      { label: 'Process', url: '#about', displayOrder: 4, active: true },
    ],
  },
  headerActions: {
    studentLoginButtonText: 'Student login',
    studentLoginURL: 'portal.html',
    freeConsultationButtonText: 'Free consultation',
    freeConsultationURL: '#contact',
  },
  headerOptions: {
    enableHeader: true,
    enableThemeSwitcher: true,
    enableMobileMenu: true,
  },
} satisfies Omit<HeaderData, 'id' | 'createdAt' | 'updatedAt'>

export const Header: GlobalConfig = {
  slug: 'header',
  label: 'Header',
  admin: {
    group: 'Website',
    description: 'Manage the website brand, navigation, actions, and header options.',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Brand',
          fields: [
            {
              name: 'brand',
              type: 'group',
              label: 'Brand',
              fields: [
                {
                  name: 'logo',
                  type: 'upload',
                  relationTo: 'media',
                },
                {
                  name: 'brandName',
                  type: 'text',
                  required: true,
                  defaultValue: defaultHeaderData.brand.brandName,
                },
                {
                  name: 'logoLink',
                  type: 'text',
                  label: 'Logo Link',
                  defaultValue: defaultHeaderData.brand.logoLink,
                  validate: validateWebURL,
                },
              ],
            },
          ],
        },
        {
          label: 'Navigation Menu',
          fields: [
            {
              name: 'navigation',
              type: 'group',
              label: 'Navigation Menu',
              fields: [
                {
                  name: 'items',
                  type: 'array',
                  label: 'Menu Items',
                  defaultValue: defaultHeaderData.navigation.items,
                  admin: {
                    initCollapsed: true,
                    components: {
                      RowLabel: '@/Header/RowLabel#RowLabel',
                    },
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
                      label: 'URL / Link',
                      required: true,
                      validate: validateWebURL,
                    },
                    {
                      name: 'openInNewTab',
                      type: 'checkbox',
                      label: 'Open in New Tab',
                      defaultValue: false,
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
        {
          label: 'Header Actions',
          fields: [
            {
              name: 'headerActions',
              type: 'group',
              label: 'Header Actions',
              fields: [
                {
                  name: 'studentLoginButtonText',
                  type: 'text',
                  label: 'Student Login Button Text',
                  defaultValue: defaultHeaderData.headerActions.studentLoginButtonText,
                },
                {
                  name: 'studentLoginURL',
                  type: 'text',
                  label: 'Student Login URL',
                  defaultValue: defaultHeaderData.headerActions.studentLoginURL,
                  validate: validateWebURL,
                },
                {
                  name: 'freeConsultationButtonText',
                  type: 'text',
                  label: 'Free Consultation Button Text',
                  defaultValue: defaultHeaderData.headerActions.freeConsultationButtonText,
                },
                {
                  name: 'freeConsultationURL',
                  type: 'text',
                  label: 'Free Consultation URL',
                  defaultValue: defaultHeaderData.headerActions.freeConsultationURL,
                  validate: validateWebURL,
                },
              ],
            },
          ],
        },
        {
          label: 'Header Options',
          fields: [
            {
              name: 'headerOptions',
              type: 'group',
              label: 'Header Options',
              fields: [
                {
                  name: 'enableHeader',
                  type: 'checkbox',
                  defaultValue: true,
                },
                {
                  name: 'enableThemeSwitcher',
                  type: 'checkbox',
                  defaultValue: true,
                },
                {
                  name: 'enableMobileMenu',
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
  hooks: {
    afterChange: [revalidateHeader],
  },
}
