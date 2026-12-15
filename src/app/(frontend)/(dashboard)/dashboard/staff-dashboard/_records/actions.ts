'use server'

import { revalidatePath } from 'next/cache'

import { DASHBOARD_COLLECTIONS, type DashboardCollection, getStaffContext } from '@/utilities/getStaffContext'

export type RecordResult = { ok: boolean; error?: string; count?: number }

/** Fields that may be set from the dashboard "Add" / "Edit" forms (everything else stays as it is). */
const ALLOWED_FIELDS: Record<DashboardCollection, string[]> = {
  destinations: ['name', 'region', 'capital', 'language', 'cardDescription', 'displayOrder', 'active'],
  universities: [
    'name',
    'abbreviation',
    'country',
    'city',
    'shortDescription',
    'websiteUrl',
    'websiteLabel',
    'youtubeUrl',
    'presentOffer',
    'featuredOffer',
    'logo',
    'featuredImage',
    'gallery',
  ],
  programs: [
    'program',
    'university',
    'destination',
    'city',
    'level',
    'field',
    'durationMonths',
    'tuitionUsd',
    'intakes',
    'requirements',
    'applyUrl',
    'active',
  ],
  services: ['title', 'summary', 'description', 'color', 'displayOrder', 'active'],
  // Leads come from the website forms; the dashboard only lists and deletes them.
  'form-submissions': [],
}

const isCollection = (v: string): v is DashboardCollection =>
  (DASHBOARD_COLLECTIONS as readonly string[]).includes(v)

const pick = (obj: Record<string, unknown>, keys: string[]) =>
  Object.fromEntries(Object.entries(obj).filter(([k, v]) => keys.includes(k) && v !== undefined))

/** Turns Payload validation errors into one readable message. */
function errorMessage(err: unknown): string {
  const e = err as { status?: number; message?: string; data?: { errors?: { message?: string; label?: string; path?: string }[] } }
  if (e?.status === 403) return 'You don’t have permission to do this.'
  const fieldErrors = e?.data?.errors
  if (fieldErrors?.length) {
    return fieldErrors.map((f) => `${f.label || f.path}: ${f.message}`).join(' · ')
  }
  return e?.message || 'Something went wrong. Please try again.'
}

const PAGE_OF: Partial<Record<DashboardCollection, string>> = { 'form-submissions': 'leads' }
const refresh = (slug: DashboardCollection) =>
  revalidatePath(`/dashboard/staff-dashboard/${PAGE_OF[slug] ?? slug}`)

export async function createRecord(
  slug: string,
  data: Record<string, unknown>,
): Promise<RecordResult> {
  if (!isCollection(slug)) return { ok: false, error: 'Unknown collection.' }
  const ctx = await getStaffContext()
  if (!ctx) return { ok: false, error: 'Your session has ended. Please sign in again.' }
  if (!ctx.access(slug).create || !ALLOWED_FIELDS[slug].length) {
    return { ok: false, error: 'You don’t have permission to add records here.' }
  }

  try {
    await ctx.payload.create({
      collection: slug,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      data: pick(data, ALLOWED_FIELDS[slug]) as any,
      user: ctx.user,
      overrideAccess: false, // RBAC access rules apply
    })
  } catch (err) {
    return { ok: false, error: errorMessage(err) }
  }
  refresh(slug)
  return { ok: true, count: 1 }
}

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']
const IMAGE_MAX_BYTES = 5 * 1024 * 1024

export type UploadResult =
  | { ok: true; image: { id: number; url: string; full?: string } }
  | { ok: false; error: string }

/**
 * Uploads one image (form field `file`) to Media for a record's image fields.
 * Anyone who may add or edit records of `slug` may upload; staff may not have
 * `media.create` themselves, so the upload is done by the server.
 */
export async function uploadImage(slug: string, form: FormData): Promise<UploadResult> {
  if (!isCollection(slug)) return { ok: false, error: 'Unknown collection.' }
  const ctx = await getStaffContext()
  if (!ctx) return { ok: false, error: 'Your session has ended. Please sign in again.' }
  const access = ctx.access(slug)
  if (!access.create && !access.update) return { ok: false, error: 'You don’t have permission to upload images here.' }

  const file = form.get('file')
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: 'Please choose an image.' }
  if (!IMAGE_TYPES.includes(file.type)) return { ok: false, error: `“${file.name}” is not a JPG, PNG, WebP, GIF or SVG image.` }
  if (file.size > IMAGE_MAX_BYTES) return { ok: false, error: `“${file.name}” is larger than 5 MB.` }
  const alt = String(form.get('alt') || '').trim() || file.name.replace(/\.[^.]+$/, '')

  try {
    const media = await ctx.payload.create({
      collection: 'media',
      data: { alt },
      file: {
        data: Buffer.from(await file.arrayBuffer()),
        mimetype: file.type,
        name: file.name || 'image',
        size: file.size,
      },
      overrideAccess: true,
    })
    return {
      ok: true,
      image: { id: media.id, url: media.sizes?.thumbnail?.url || media.url || '', full: media.url || undefined },
    }
  } catch (err) {
    ctx.payload.logger.error({ err, msg: 'Dashboard: image upload failed' })
    return { ok: false, error: `Could not upload “${file.name}”. Please try again.` }
  }
}

/** Saves the fields of an "Edit" form. Fields left out of the form are not changed. */
export async function updateRecord(
  slug: string,
  id: number,
  data: Record<string, unknown>,
): Promise<RecordResult> {
  if (!isCollection(slug)) return { ok: false, error: 'Unknown collection.' }
  if (!Number.isInteger(id)) return { ok: false, error: 'Unknown record.' }
  const ctx = await getStaffContext()
  if (!ctx) return { ok: false, error: 'Your session has ended. Please sign in again.' }
  if (!ctx.access(slug).update || !ALLOWED_FIELDS[slug].length) {
    return { ok: false, error: 'You don’t have permission to change records here.' }
  }

  try {
    await ctx.payload.update({
      collection: slug,
      id,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      data: pick(data, ALLOWED_FIELDS[slug]) as any,
      user: ctx.user,
      overrideAccess: false, // RBAC access rules apply
    })
  } catch (err) {
    return { ok: false, error: errorMessage(err) }
  }
  refresh(slug)
  return { ok: true, count: 1 }
}

export async function deleteRecords(slug: string, ids: number[]): Promise<RecordResult> {
  if (!isCollection(slug)) return { ok: false, error: 'Unknown collection.' }
  const ctx = await getStaffContext()
  if (!ctx) return { ok: false, error: 'Your session has ended. Please sign in again.' }
  if (!ctx.access(slug).delete) return { ok: false, error: 'You don’t have permission to delete records here.' }
  const clean = ids.filter((id) => Number.isInteger(id))
  if (!clean.length) return { ok: false, error: 'Nothing selected.' }

  try {
    const res = await ctx.payload.delete({
      collection: slug,
      where: { id: { in: clean } },
      user: ctx.user,
      overrideAccess: false,
    })
    refresh(slug)
    if (res.errors.length) {
      return {
        ok: res.docs.length > 0,
        count: res.docs.length,
        error: `${res.errors.length} record(s) could not be deleted: ${res.errors[0]?.message}`,
      }
    }
    return { ok: true, count: res.docs.length }
  } catch (err) {
    return { ok: false, error: errorMessage(err) }
  }
}

export async function setActive(slug: string, id: number, active: boolean): Promise<RecordResult> {
  // Only collections with a "Show on website" (`active`) field.
  if (!isCollection(slug) || slug === 'form-submissions' || slug === 'universities') {
    return { ok: false, error: 'Unknown collection.' }
  }
  const ctx = await getStaffContext()
  if (!ctx) return { ok: false, error: 'Your session has ended. Please sign in again.' }
  if (!ctx.access(slug).update) return { ok: false, error: 'You don’t have permission to change this.' }

  try {
    await ctx.payload.update({
      collection: slug,
      id,
      data: { active },
      user: ctx.user,
      overrideAccess: false,
    })
  } catch (err) {
    return { ok: false, error: errorMessage(err) }
  }
  refresh(slug)
  return { ok: true, count: 1 }
}
