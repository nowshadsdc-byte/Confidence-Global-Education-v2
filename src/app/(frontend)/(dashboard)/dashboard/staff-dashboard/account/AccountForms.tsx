'use client'

import { Camera, KeyRound, ShieldAlert, Trash2, UserRound } from 'lucide-react'
import React, { useActionState, useEffect, useRef, useState } from 'react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

import {
  type ActionState,
  changePassword,
  deactivateAccount,
  updateProfile,
} from './actions'

type Props = {
  user: { name: string; email: string; avatarURL: string | null }
}

const initials = (name: string, email: string) =>
  (name || email)
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

function Status({ state }: { state: ActionState }) {
  if (state.error) {
    return (
      <p role="alert" className="text-sm text-red-600 dark:text-red-400">
        {state.error}
      </p>
    )
  }
  if (state.ok && state.message) {
    return (
      <p role="status" className="text-sm text-emerald-700 dark:text-emerald-400">
        {state.message}
      </p>
    )
  }
  return null
}

export function AccountForms({ user }: Props) {
  return (
    <>
      <ProfileCard user={user} />
      <PasswordCard />
      <DeactivateCard />
    </>
  )
}

/* -------------------------------- profile -------------------------------- */

function ProfileCard({ user }: Props) {
  const [state, action, pending] = useActionState(updateProfile, {})
  const fileRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [remove, setRemove] = useState(false)
  const [fileError, setFileError] = useState('')

  // Clear the local preview once the new photo is saved.
  useEffect(() => {
    if (state.ok) {
      setPreview(null)
      setRemove(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }, [state])

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview)
  }, [preview])

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    setFileError('')
    if (!f) return setPreview(null)
    if (f.size > 5 * 1024 * 1024) {
      setFileError('Photo must be 5 MB or smaller.')
      e.target.value = ''
      return
    }
    setRemove(false)
    setPreview(URL.createObjectURL(f))
  }

  const shown = remove ? null : preview || user.avatarURL

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <UserRound className="size-5" /> Profile
        </CardTitle>
        <CardDescription>Your photo and name are shown in the dashboard.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={action}>
          <FieldGroup>
            <div className="flex flex-wrap items-center gap-4">
              <Avatar className="size-20 rounded-xl">
                {shown && <AvatarImage src={shown} alt="Profile photo" className="object-cover" />}
                <AvatarFallback className="rounded-xl text-lg">
                  {initials(user.name, user.email)}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-wrap gap-2">
                <input
                  ref={fileRef}
                  id="avatar"
                  name="avatar"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="sr-only"
                  onChange={onFile}
                />
                <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
                  <Camera /> {user.avatarURL || preview ? 'Change photo' : 'Upload photo'}
                </Button>
                {(user.avatarURL || preview) && !remove && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setRemove(true)
                      setPreview(null)
                      if (fileRef.current) fileRef.current.value = ''
                    }}
                  >
                    <Trash2 /> Remove
                  </Button>
                )}
                <input type="hidden" name="removeAvatar" value={remove ? '1' : ''} />
              </div>
              <p className="w-full text-xs text-muted-foreground">
                JPG, PNG, WebP or GIF, up to 5 MB. {remove && 'The photo will be removed when you save.'}
              </p>
              {fileError && <p className="w-full text-sm text-red-600 dark:text-red-400">{fileError}</p>}
            </div>

            <Field>
              <FieldLabel htmlFor="name">Name</FieldLabel>
              <Input id="name" name="name" defaultValue={user.name} required maxLength={80} />
            </Field>
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input id="email" value={user.email} disabled readOnly />
              <FieldDescription>Ask an administrator to change your email address.</FieldDescription>
            </Field>

            <div className="flex items-center gap-3">
              <Button type="submit" disabled={pending}>
                {pending ? 'Saving…' : 'Save profile'}
              </Button>
              <Status state={state} />
            </div>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}

/* -------------------------------- password -------------------------------- */

function PasswordCard() {
  const [state, action, pending] = useActionState(changePassword, {})
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (state.ok) formRef.current?.reset()
  }, [state])

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <KeyRound className="size-5" /> Password
        </CardTitle>
        <CardDescription>
          Use at least 8 characters. Changing it signs you out on your other devices.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form ref={formRef} action={action}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="currentPassword">Current password</FieldLabel>
              <Input
                id="currentPassword"
                name="currentPassword"
                type="password"
                autoComplete="current-password"
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="newPassword">New password</FieldLabel>
              <Input
                id="newPassword"
                name="newPassword"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="confirmPassword">Confirm new password</FieldLabel>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </Field>
            <div className="flex items-center gap-3">
              <Button type="submit" disabled={pending}>
                {pending ? 'Updating…' : 'Update password'}
              </Button>
              <Status state={state} />
            </div>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}

/* ------------------------------- deactivate ------------------------------- */

function DeactivateCard() {
  const [state, action, pending] = useActionState(deactivateAccount, {})
  const [open, setOpen] = useState(false)

  return (
    <Card className="border-red-200 dark:border-red-900/60">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg text-red-700 dark:text-red-400">
          <ShieldAlert className="size-5" /> Deactivate account
        </CardTitle>
        <CardDescription>
          You will be signed out and won’t be able to sign in again. Your content is kept. An
          administrator can reactivate your account later.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!open ? (
          <Button type="button" variant="destructive" onClick={() => setOpen(true)}>
            Deactivate my account…
          </Button>
        ) : (
          <form action={action}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="deactivatePassword">Enter your password to confirm</FieldLabel>
                <Input
                  id="deactivatePassword"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                />
              </Field>
              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" name="confirm" required className="mt-0.5 size-4" />
                I understand that I will be signed out and cannot sign in until an administrator
                reactivates my account.
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" variant="destructive" disabled={pending}>
                  {pending ? 'Deactivating…' : 'Deactivate account'}
                </Button>
                <Button type="button" variant="ghost" onClick={() => setOpen(false)} disabled={pending}>
                  Cancel
                </Button>
                <Status state={state} />
              </div>
            </FieldGroup>
          </form>
        )}
      </CardContent>
    </Card>
  )
}
