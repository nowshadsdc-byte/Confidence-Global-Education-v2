import type {
  CollectionBeforeChangeHook,
  CollectionBeforeDeleteHook,
  CollectionConfig,
  TextFieldSingleValidation,
} from 'payload'

import { APIError, slugField } from 'payload'
import { slugify } from 'payload/shared'

import { anyone } from '../../access/anyone'
import { authenticated } from '../../access/authenticated'
import { bulkEndpoints } from '../../bulk/endpoints'
import { revalidateUniversity, revalidateUniversityDelete } from './hooks/revalidateUniversity'

const validateUrl: TextFieldSingleValidation = (value) => {
  if (!value) return true
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
      ? true
      : 'Please enter a link that starts with http:// or https://'
  } catch {
    return 'Please enter a full link, e.g. https://www.example.edu'
  }
}

const validateYouTube: TextFieldSingleValidation = (value, args) => {
  const base = validateUrl(value, args)
  if (base !== true || !value) return base
  const host = new URL(value).hostname.replace(/^www\.|^m\./, '')
  return ['youtube.com', 'youtu.be', 'youtube-nocookie.com'].includes(host)
    ? true
    : 'Please enter a YouTube link.'
}

// Every program needs a university, so one that still has programs cannot be deleted.
const keepIfUsed: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const { totalDocs } = await req.payload.count({
    collection: 'programs',
    where: { university: { equals: id } },
    overrideAccess: true,
    req,
  })
  if (totalDocs > 0) {
    throw new APIError(
      `This university still has ${totalDocs} program${totalDocs === 1 ? '' : 's'}. Move or delete ${totalDocs === 1 ? 'it' : 'them'} first.`,
      400,
      null,
      true,
    )
  }
}

// Two universities may share a name (in different countries): keep their page URLs unique.
// Runs before Payload's own slug generation, so the slug is worked out here the same way.
const uniqueSlug: CollectionBeforeChangeHook = async ({ data, originalDoc, operation, req }) => {
  const generate = data.generateSlug ?? originalDoc?.generateSlug ?? true
  const given = typeof data.slug === 'string' && data.slug ? data.slug : null
  const name = typeof data.name === 'string' ? data.name : originalDoc?.name
  const base =
    operation === 'create'
      ? slugify(given || name || '')
      : given && !generate
        ? given
        : generate && name
          ? slugify(name)
          : null
  if (!base) return data

  let slug = base
  for (let n = 2; n < 100; n++) {
    const { totalDocs } = await req.payload.count({
      collection: 'universities',
      where: {
        and: [{ slug: { equals: slug } }, ...(originalDoc?.id ? [{ id: { not_equals: originalDoc.id } }] : [])],
      },
      overrideAccess: true,
      req,
    })
    if (!totalDocs) break
    slug = `${base}-${n}`
  }
  data.slug = slug
  // Payload would regenerate the plain slug from the name on update; keep the unique one.
  if (slug !== base && operation === 'update') data.generateSlug = false
  return data
}

// Access is replaced by the RBAC plugin (permissions `universities.*`); this is the fallback.
export const Universities: CollectionConfig<'universities'> = {
  slug: 'universities',
  labels: {
    singular: 'University',
    plural: 'Universities',
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  // What a program gets when it loads its university (depth 1).
  defaultPopulate: {
    name: true,
    slug: true,
    abbreviation: true,
    city: true,
    country: true,
    logo: true,
    websiteUrl: true,
    websiteLabel: true,
  },
  defaultSort: 'name',
  admin: {
    components: {
      // Bulk CSV download / upload above the list.
      beforeListTable: [
        { path: '@/bulk/admin/BulkImportBar#BulkImportBar', clientProps: { slug: 'universities' } },
      ],
    },
    useAsTitle: 'name',
    defaultColumns: ['name', 'abbreviation', 'country', 'city', 'featuredOffer', 'updatedAt'],
    listSearchableFields: ['name', 'abbreviation', 'city'],
  },
  endpoints: bulkEndpoints('universities'),
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'name',
          type: 'text',
          label: 'University name',
          required: true,
          admin: { width: '70%' },
        },
        {
          name: 'abbreviation',
          type: 'text',
          label: 'Abbreviation name',
          admin: {
            placeholder: 'e.g. MIT',
            width: '30%',
          },
        },
      ],
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'General',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'country',
                  type: 'relationship',
                  relationTo: 'destinations',
                  label: 'University country',
                  required: true,
                  admin: {
                    description: 'Choose from the Destinations.',
                    width: '50%',
                  },
                },
                {
                  name: 'city',
                  type: 'text',
                  label: 'University city',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'shortDescription',
              type: 'textarea',
              label: 'University short description',
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'websiteUrl',
                  type: 'text',
                  label: 'University website link',
                  validate: validateUrl,
                  admin: {
                    placeholder: 'https://www.example.edu',
                    width: '50%',
                  },
                },
                {
                  name: 'websiteLabel',
                  type: 'text',
                  label: 'Website link label',
                  defaultValue: 'Explore',
                  admin: {
                    description: 'Text of the website button.',
                    width: '50%',
                  },
                },
              ],
            },
          ],
        },
        {
          label: 'Offer',
          fields: [
            {
              name: 'presentOffer',
              type: 'text',
              label: 'Present offer',
              admin: {
                placeholder: 'e.g. Up to 50% tuition scholarship for 2027 intake',
                description: 'Shown next to the university on its destination page. Leave empty if there is no offer.',
              },
            },
            {
              name: 'featuredOffer',
              type: 'checkbox',
              label: 'Highlight as featured offer',
              defaultValue: false,
              admin: {
                description:
                  'Shows this university in the animated "Featured offers" strip of its destination page and highlights its row.',
              },
            },
          ],
        },
        {
          label: 'Media',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'logo',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Logo',
                  admin: { width: '50%' },
                },
                {
                  name: 'featuredImage',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Featured image',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'gallery',
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              label: 'Gallery pictures',
            },
            {
              name: 'youtubeUrl',
              type: 'text',
              label: 'YouTube video link',
              validate: validateYouTube,
              admin: {
                placeholder: 'https://www.youtube.com/watch?v=…',
              },
            },
          ],
        },
        {
          label: 'Programs',
          fields: [
            {
              name: 'programs',
              type: 'join',
              collection: 'programs',
              on: 'university',
              admin: {
                defaultColumns: ['program', 'level', 'field', 'tuitionUsd', 'active'],
              },
            },
          ],
        },
      ],
    },
    slugField({ useAsSlug: 'name' }),
  ],
  hooks: {
    afterChange: [revalidateUniversity],
    afterDelete: [revalidateUniversityDelete],
    beforeChange: [uniqueSlug],
    beforeDelete: [keepIfUsed],
  },
}
