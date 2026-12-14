import type { CollectionConfig } from 'payload'

import { anyone } from '../../access/anyone'
import { authenticated } from '../../access/authenticated'
import { revalidateProgram, revalidateProgramDelete } from './hooks/revalidateProgram'

export const programLevels = [
  { label: 'Foundation', value: 'foundation' },
  { label: 'Diploma', value: 'diploma' },
  { label: 'Bachelor’s', value: 'bachelors' },
  { label: 'Pre-Master’s', value: 'pre-masters' },
  { label: 'Master’s', value: 'masters' },
  { label: 'PhD', value: 'phd' },
]

export const programFields = [
  { label: 'Business & Management', value: 'business-management' },
  { label: 'Engineering & IT', value: 'engineering-it' },
  { label: 'Health & Medicine', value: 'health-medicine' },
  { label: 'Science', value: 'science' },
  { label: 'Arts, Design & Media', value: 'arts-design-media' },
  { label: 'Social Sciences & Law', value: 'social-sciences-law' },
  { label: 'Education', value: 'education' },
  { label: 'Hospitality & Tourism', value: 'hospitality-tourism' },
  { label: 'Agriculture & Environment', value: 'agriculture-environment' },
  { label: 'Culture & Arts', value: 'culture-arts' },
  { label: 'Other', value: 'other' },
]

export const intakeMonths = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
].map((month) => ({ label: month, value: month.toLowerCase() }))

export const Programs: CollectionConfig<'programs'> = {
  slug: 'programs',
  labels: {
    singular: 'Program',
    plural: 'Programs',
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    useAsTitle: 'program',
    defaultColumns: ['program', 'university', 'destination', 'level', 'tuitionUsd', 'active'],
    listSearchableFields: ['program', 'university', 'city'],
  },
  fields: [
    {
      name: 'program',
      type: 'text',
      label: 'Program name',
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'university',
          type: 'text',
          required: true,
          admin: { width: '50%' },
        },
        {
          name: 'destination',
          type: 'relationship',
          relationTo: 'destinations',
          required: true,
          admin: { width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'city',
          type: 'text',
          admin: { width: '33%' },
        },
        {
          name: 'level',
          type: 'select',
          options: programLevels,
          required: true,
          admin: { width: '33%' },
        },
        {
          name: 'field',
          type: 'select',
          label: 'Field of study',
          options: programFields,
          required: true,
          admin: { width: '33%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'durationMonths',
          type: 'number',
          label: 'Duration (months)',
          min: 0,
          admin: { width: '33%' },
        },
        {
          name: 'tuitionUsd',
          type: 'number',
          label: 'Tuition per year (USD)',
          min: 0,
          admin: { width: '33%' },
        },
        {
          name: 'intakes',
          type: 'select',
          hasMany: true,
          options: intakeMonths,
          admin: { width: '33%' },
        },
      ],
    },
    {
      name: 'requirements',
      type: 'group',
      label: 'Entry requirements',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'minCgpa',
              type: 'number',
              label: 'Minimum CGPA (out of 4.00)',
              min: 0,
              max: 4,
              admin: { width: '25%', step: 0.01 },
            },
            {
              name: 'ielts',
              type: 'number',
              label: 'IELTS',
              min: 0,
              max: 9,
              admin: { width: '25%', step: 0.5 },
            },
            {
              name: 'pte',
              type: 'number',
              label: 'PTE',
              min: 10,
              max: 90,
              admin: { width: '25%' },
            },
            {
              name: 'moiAccepted',
              type: 'checkbox',
              label: 'MOI accepted',
              defaultValue: false,
              admin: { width: '25%' },
            },
          ],
        },
      ],
    },
    {
      name: 'applyUrl',
      type: 'text',
      label: 'Apply URL',
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        position: 'sidebar',
        description: 'Uncheck to hide this program on the website.',
      },
    },
  ],
  hooks: {
    afterChange: [revalidateProgram],
    afterDelete: [revalidateProgramDelete],
  },
}
