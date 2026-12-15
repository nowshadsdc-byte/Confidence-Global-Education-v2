import { intakeMonths, programFields, programLevels } from '../collections/Programs/options'
import type { BulkCollection } from './types'

type Option = { label: string; value: string }

export type Column = {
  /** CSV header and field path, e.g. `requirements.ielts`. */
  key: string
  /** Human name; also accepted as a header. */
  label: string
  kind: 'text' | 'number' | 'boolean' | 'select' | 'multiselect' | 'list' | 'relation'
  required?: boolean
  options?: Option[]
  relationTo?: 'destinations' | 'universities'
  /** For `list`: the text field of each array item. */
  itemKey?: string
  min?: number
  max?: number
  /** Must be a full http(s) link. */
  url?: boolean
  /** Shown in the column help. */
  hint?: string
}

export type CollectionSpec = {
  /** Field shown as the record's name. */
  titleKey: string
  /** Columns summarised next to the name in the preview. */
  summary: string[]
  columns: Column[]
}

/**
 * What can be imported and exported for each collection. Images are left out:
 * they are kept as they are on update and can be added in the edit forms.
 * Slugs are made from the name automatically.
 */
export const SPECS: Record<BulkCollection, CollectionSpec> = {
  destinations: {
    titleKey: 'name',
    summary: ['region', 'capital'],
    columns: [
      { key: 'name', label: 'Name', kind: 'text', required: true },
      { key: 'region', label: 'Region', kind: 'text' },
      { key: 'capital', label: 'Capital', kind: 'text' },
      { key: 'language', label: 'Language', kind: 'text' },
      { key: 'cardDescription', label: 'Card description', kind: 'text' },
      { key: 'about', label: 'About', kind: 'text' },
      { key: 'whyStudy', label: 'Why study here', kind: 'list', itemKey: 'point', hint: 'One point per line (or separated by |).' },
      { key: 'mapName', label: 'Map name', kind: 'text' },
      { key: 'longitude', label: 'Longitude', kind: 'number', min: -180, max: 180 },
      { key: 'latitude', label: 'Latitude', kind: 'number', min: -90, max: 90 },
      { key: 'mapBounds.west', label: 'Map west', kind: 'number' },
      { key: 'mapBounds.south', label: 'Map south', kind: 'number' },
      { key: 'mapBounds.east', label: 'Map east', kind: 'number' },
      { key: 'mapBounds.north', label: 'Map north', kind: 'number' },
      { key: 'cardColors.start', label: 'Card colour start', kind: 'text' },
      { key: 'cardColors.end', label: 'Card colour end', kind: 'text' },
      { key: 'flagSvg', label: 'Flag SVG', kind: 'text' },
      { key: 'displayOrder', label: 'Display order', kind: 'number' },
      { key: 'active', label: 'Active', kind: 'boolean' },
    ],
  },
  universities: {
    titleKey: 'name',
    summary: ['country', 'city'],
    columns: [
      { key: 'name', label: 'University name', kind: 'text', required: true },
      { key: 'abbreviation', label: 'Abbreviation', kind: 'text' },
      { key: 'country', label: 'Country', kind: 'relation', relationTo: 'destinations', required: true },
      { key: 'city', label: 'City', kind: 'text' },
      { key: 'shortDescription', label: 'Short description', kind: 'text' },
      { key: 'websiteUrl', label: 'Website link', kind: 'text', url: true },
      { key: 'websiteLabel', label: 'Website link label', kind: 'text' },
      { key: 'youtubeUrl', label: 'YouTube video link', kind: 'text', url: true },
      { key: 'presentOffer', label: 'Present offer', kind: 'text' },
      { key: 'featuredOffer', label: 'Featured offer', kind: 'boolean' },
    ],
  },
  programs: {
    titleKey: 'program',
    summary: ['university', 'destination', 'level'],
    columns: [
      { key: 'program', label: 'Program name', kind: 'text', required: true },
      // Optional in the file: the university's country is used when it is empty.
      {
        key: 'destination',
        label: 'Destination',
        kind: 'relation',
        relationTo: 'destinations',
        hint: 'Destination name. Leave empty to use the university’s country.',
      },
      { key: 'university', label: 'University', kind: 'relation', relationTo: 'universities', required: true },
      { key: 'city', label: 'City', kind: 'text' },
      { key: 'level', label: 'Level', kind: 'select', options: programLevels, required: true },
      { key: 'field', label: 'Field of study', kind: 'select', options: programFields, required: true },
      { key: 'durationMonths', label: 'Duration (months)', kind: 'number', min: 0 },
      { key: 'tuitionUsd', label: 'Tuition per year (USD)', kind: 'number', min: 0 },
      { key: 'intakes', label: 'Intakes', kind: 'multiselect', options: intakeMonths, hint: 'Months separated by commas, e.g. Jan, Sep.' },
      { key: 'requirements.minCgpa', label: 'Minimum CGPA', kind: 'number', min: 0, max: 4 },
      { key: 'requirements.ielts', label: 'IELTS', kind: 'number', min: 0, max: 9 },
      { key: 'requirements.pte', label: 'PTE', kind: 'number', min: 10, max: 90 },
      { key: 'requirements.moiAccepted', label: 'MOI accepted', kind: 'boolean' },
      { key: 'applyUrl', label: 'Apply URL', kind: 'text' },
      { key: 'active', label: 'Active', kind: 'boolean' },
    ],
  },
}
