'use server'

import configPromise from '@payload-config'
import { revalidatePath } from 'next/cache'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

import type { Media, User } from '@/payload-types'

export type ActionState = { ok?: boolean; error?: string; message?: string }

const AVATAR_MAX_BYTES = 5 * 1024 * 1024
const AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
/** Avatars uploaded here are tagged with this alt text so only they get cleaned up. */
const avatarAlt = (userId: number) => `Profile photo · user ${userId}`

/** The signed-in, active user (with session id), or an error. */
async function currentUser() {
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers: await headers() })
  if (!user || user.collection !== 'users' || (user as User).active === false) {
    return { payload, user: null }
  }
  return { payload, user: user as User & { collection: 'users'; _sid?: string } }
}

/** Checks a password with Payload's own login (also counts failed attempts / lockout). */
async function passwordMatches(
  payload: Awaited<ReturnType<typeof getPayload>>,
  email: string,
  password: string,
) {
  try {
    await payload.login({ collection: 'users', data: { email, password } })
    return true
  } catch {
    return false
  }
}

const done = (message: string): ActionState => {
  revalidatePath('/dashboard/staff-dashboard', 'layout')
  return { ok: true, message }
}

/* ------------------------------ name + photo ------------------------------ */

export async function updateProfile(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { payload, user } = await currentUser()
  if (!user) return { error: 'Your session has ended. Please sign in again.' }

  const name = String(form.get('name') || '').trim()
  if (!name) return { error: 'Please enter your name.' }
  if (name.length > 80) return { error: 'Name is too long (max 80 characters).' }

  const file = form.get('avatar')
  const removeAvatar = form.get('removeAvatar') === '1'
  const oldAvatarId =
    user.avatar && typeof user.avatar === 'object' ? user.avatar.id : (user.avatar ?? null)

  let avatar: number | null | undefined // undefined = unchanged
  try {
    if (file instanceof File && file.size > 0) {
      if (!AVATAR_TYPES.includes(file.type)) return { error: 'Photo must be a JPG, PNG, WebP or GIF image.' }
      if (file.size > AVATAR_MAX_BYTES) return { error: 'Photo must be 5 MB or smaller.' }
      // Users may not have media.create, so the upload itself is done by the server.
      const media = await payload.create({
        collection: 'media',
        data: { alt: avatarAlt(user.id) },
        file: {
          data: Buffer.from(await file.arrayBuffer()),
          mimetype: file.type,
          name: file.name || 'avatar',
          size: file.size,
        },
        overrideAccess: true,
      })
      avatar = media.id
    } else if (removeAvatar) {
      avatar = null
    }

    await payload.update({
      collection: 'users',
      id: user.id,
      data: avatar === undefined ? { name } : { name, avatar },
      user,
      overrideAccess: false, // users may update their own profile only
    })

    // Remove the replaced photo if it was uploaded from this page.
    if (avatar !== undefined && oldAvatarId != null && oldAvatarId !== avatar) {
      const old = await payload
        .findByID({ collection: 'media', id: oldAvatarId, depth: 0, overrideAccess: true })
        .catch(() => null)
      if (old && (old as Media).alt === avatarAlt(user.id)) {
        await payload.delete({ collection: 'media', id: old.id, overrideAccess: true }).catch(() => null)
      }
    }
  } catch (err) {
    payload.logger.error({ err, msg: 'Account: profile update failed' })
    return { error: 'Could not save your profile. Please try again.' }
  }

  return done('Profile updated.')
}

/* -------------------------------- password -------------------------------- */

export async function changePassword(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { payload, user } = await currentUser()
  if (!user) return { error: 'Your session has ended. Please sign in again.' }

  const current = String(form.get('currentPassword') || '')
  const next = String(form.get('newPassword') || '')
  const confirm = String(form.get('confirmPassword') || '')

  if (!current || !next) return { error: 'Please fill in all password fields.' }
  if (next.length < 8) return { error: 'New password must be at least 8 characters.' }
  if (next !== confirm) return { error: 'The new passwords do not match.' }
  if (next === current) return { error: 'The new password must be different from the current one.' }

  if (!(await passwordMatches(payload, user.email, current))) {
    return { error: 'Your current password is not correct.' }
  }

  try {
    // Payload keeps this session and signs out every other device.
    await payload.update({
      collection: 'users',
      id: user.id,
      data: { password: next },
      user,
      overrideAccess: false,
    })
  } catch (err) {
    payload.logger.error({ err, msg: 'Account: password change failed' })
    return { error: 'Could not change your password. Please try again.' }
  }

  return done('Password changed. Other devices have been signed out.')
}

/* ------------------------------- deactivate ------------------------------- */

export async function deactivateAccount(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { payload, user } = await currentUser()
  if (!user) return { error: 'Your session has ended. Please sign in again.' }

  if (form.get('confirm') !== 'on') return { error: 'Please tick the box to confirm.' }
  const password = String(form.get('password') || '')
  if (!password) return { error: 'Please enter your password to confirm.' }
  if (!(await passwordMatches(payload, user.email, password))) {
    return { error: 'Your password is not correct.' }
  }

  // Never leave the site without a Super Admin.
  const superRole = await payload.find({
    collection: 'roles',
    where: { slug: { equals: 'super-admin' } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const superId = superRole.docs[0]?.id
  const roleIds = (user.roles || []).map((r) => (typeof r === 'object' ? r.id : r))
  if (superId != null && roleIds.includes(superId)) {
    const { totalDocs } = await payload.count({
      collection: 'users',
      where: { and: [{ roles: { in: [superId] } }, { active: { not_equals: false } }] },
      overrideAccess: true,
    })
    if (totalDocs <= 1) {
      return { error: 'You are the only active Super Admin. Give another user Super Admin first.' }
    }
  }

  try {
    await payload.update({
      collection: 'users',
      id: user.id,
      data: { active: false, deactivatedAt: new Date().toISOString(), sessions: [] },
      overrideAccess: true, // the `active` field is admin-only; the password was confirmed above
    })
  } catch (err) {
    payload.logger.error({ err, msg: 'Account: deactivation failed' })
    return { error: 'Could not deactivate your account. Please try again.' }
  }

  ;(await cookies()).delete(`${payload.config.cookiePrefix || 'payload'}-token`)
  redirect('/dashboard/staff-login?deactivated=1')
}
