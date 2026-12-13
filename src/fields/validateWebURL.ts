import type { TextFieldValidation } from 'payload'

export const validateWebURL: TextFieldValidation = (value) => {
  if (!value) return true
  if (!/^[a-z][a-z\d+.-]*:/i.test(value)) return true

  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol) || 'Enter a valid HTTP or HTTPS URL.'
  } catch {
    return 'Enter a valid HTTP or HTTPS URL.'
  }
}
