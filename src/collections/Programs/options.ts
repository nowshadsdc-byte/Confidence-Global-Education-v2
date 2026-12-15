/** Choices of the program fields; kept apart so they can be imported without the collection. */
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
