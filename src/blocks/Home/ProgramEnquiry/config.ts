import type { Block } from 'payload'

export const ProgramEnquiry: Block = {
  slug: 'programEnquiry',
  interfaceName: 'ProgramEnquiryBlock',
  labels: { singular: 'Program enquiry form', plural: 'Program enquiry forms' },
  fields: [
    { name: 'eyebrow', type: 'text', label: 'Small top text' },
    { name: 'heading', type: 'text', required: true },
    { name: 'description', type: 'textarea' },
    {
      name: 'form',
      type: 'relationship',
      relationTo: 'forms',
      required: true,
      label: 'Save submissions to form',
      admin: {
        description:
          'Submissions are stored under Form Submissions for this form. Email notifications can be set on the form. On a program page the current program is selected by default.',
      },
    },
    {
      name: 'labels',
      type: 'group',
      label: 'Form text',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text', label: 'Full name placeholder', defaultValue: 'Full name', admin: { width: '33%' } },
            { name: 'phone', type: 'text', label: 'Phone placeholder', defaultValue: 'Phone number', admin: { width: '33%' } },
            { name: 'email', type: 'text', label: 'Email placeholder', defaultValue: 'Email (optional)', admin: { width: '33%' } },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'program',
              type: 'text',
              label: 'Program picker placeholder',
              defaultValue: 'Select a program',
              admin: { width: '50%' },
            },
            {
              name: 'message',
              type: 'text',
              label: 'Message placeholder',
              defaultValue: 'Tell us about your plans (optional)',
              admin: { width: '50%' },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'button', type: 'text', label: 'Button label', defaultValue: 'Send application', admin: { width: '33%' } },
            {
              name: 'success',
              type: 'text',
              label: 'Success message',
              defaultValue: 'Thank you — we’ll be in touch shortly.',
              admin: { width: '33%' },
            },
            {
              name: 'error',
              type: 'text',
              label: 'Error message',
              defaultValue: 'Sorry, we couldn’t send your request. Please try again or call us.',
              admin: { width: '33%' },
            },
          ],
        },
      ],
    },
  ],
}
