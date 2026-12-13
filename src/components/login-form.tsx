'use client'

import { useRouter } from 'next/navigation'
import React, { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { cn } from '@/utilities/ui'

/**
 * Staff login (shadcn login-02). Signs in a Payload admin user through
 * POST /api/users/login, which sets the HttpOnly `payload-token` cookie.
 */
export function LoginForm({
  className,
  notice,
  ...props
}: React.ComponentProps<'form'> & { notice?: string }) {
  const router = useRouter()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const email = String(form.get('email') || '').trim()
    const password = String(form.get('password') || '')

    if (!email || !password) {
      setError('Please enter your email and password.')
      return
    }

    setError('')
    setBusy(true)
    try {
      const res = await fetch('/api/users/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      if (!res.ok) {
        let apiMessage = ''
        try {
          apiMessage = (await res.json())?.errors?.[0]?.message || ''
        } catch {
          /* not JSON */
        }
        setError(
          res.status === 401 || res.status === 400
            ? 'That email or password isn’t right.'
            : res.status === 423 || res.status === 429
              ? 'Too many attempts. Please try again later.'
              : res.status === 403 && apiMessage
                ? apiMessage // e.g. "This account has been deactivated…"
                : 'Could not sign in. Please try again.',
        )
        return
      }
      router.replace('/dashboard/staff-dashboard')
      router.refresh()
    } catch {
      setError('Could not reach the server. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form
      className={cn('flex flex-col gap-6', className)}
      onSubmit={onSubmit}
      noValidate
      {...props}
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Staff login</h1>
          <p className="text-sm text-balance text-muted-foreground">
            Sign in with your CGE admin account
          </p>
        </div>
        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input id="email" name="email" type="email" autoComplete="username" required />
        </Field>
        <Field>
          <div className="flex items-center">
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <a
              href="/admin/forgot"
              className="ml-auto text-sm underline-offset-4 hover:underline"
            >
              Forgot your password?
            </a>
          </div>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </Field>
        {notice && !error && (
          <p role="status" className="rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">
            {notice}
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        <Field>
          <Button type="submit" disabled={busy}>
            {busy ? 'Signing in…' : 'Login'}
          </Button>
          <FieldDescription className="text-center">
            Need an account? Ask an administrator.
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  )
}
