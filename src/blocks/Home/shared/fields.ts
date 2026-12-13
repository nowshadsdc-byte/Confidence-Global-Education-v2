import type { Field } from 'payload'

/** A button made of a label and a URL, shown side by side in the admin. */
export const buttonField = (name: string, label: string): Field => ({
  name,
  type: 'group',
  label,
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'label', type: 'text', admin: { width: '50%' } },
        { name: 'url', type: 'text', label: 'URL', admin: { width: '50%' } },
      ],
    },
  ],
})
