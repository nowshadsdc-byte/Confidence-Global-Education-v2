import type { CollectionConfig } from 'payload'

import { anyone } from '../../access/anyone'
import { authenticated } from '../../access/authenticated'
import { bulkEndpoints } from '../../bulk/endpoints'
import { revalidateProgram, revalidateProgramDelete } from './hooks/revalidateProgram'

import { intakeMonths, programFields, programLevels } from './options'

export { intakeMonths, programFields, programLevels }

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
    components: {
      // Bulk CSV download / upload above the list.
      beforeListTable: [
        { path: '@/bulk/admin/BulkImportBar#BulkImportBar', clientProps: { slug: 'programs' } },
      ],
    },
    useAsTitle: 'program',
    defaultColumns: ['program', 'university', 'destination', 'level', 'tuitionUsd', 'active'],
    listSearchableFields: ['program', 'city'],
  },
  endpoints: bulkEndpoints('programs'),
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
          name: 'destination',
          type: 'relationship',
          relationTo: 'destinations',
          required: true,
          admin: { width: '50%' },
        },
        {
          name: 'university',
          type: 'relationship',
          relationTo: 'universities',
          required: true,
          // Once a destination is chosen, only that country's universities are offered.
          filterOptions: ({ siblingData }) => {
            const d = (siblingData as { destination?: unknown })?.destination
            const id = d && typeof d === 'object' ? (d as { id: unknown }).id : d
            return id ? { country: { equals: id } } : true
          },
          admin: {
            description: 'Choose from the Universities collection.',
            width: '50%',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'city',
          type: 'text',
          admin: {
            description: 'Leave empty to use the university’s city.',
            width: '33%',
          },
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
