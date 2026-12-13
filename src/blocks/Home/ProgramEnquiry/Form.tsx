'use client'

import React, { useEffect, useState } from 'react'

import { getClientSideURL } from '@/utilities/getURL'

import shared from '../shared/styles.module.css'
import type { ProgramOptionGroup } from '../shared/programTypes'
import styles from './styles.module.css'

type Labels = {
  name: string
  phone: string
  email: string
  program: string
  message: string
  button: string
  success: string
  error: string
}

type Props = {
  formID: number | string
  groups: ProgramOptionGroup[]
  /** The program selected by default (the program of the current page). */
  selected: string
  labels: Labels
}

type Status = 'idle' | 'sending' | 'sent' | 'error'

export function EnquiryForm({ formID, groups, selected, labels }: Props) {
  const [program, setProgram] = useState(selected)
  const [status, setStatus] = useState<Status>('idle')

  // Follow the page's program (e.g. after client-side navigation between programs).
  useEffect(() => setProgram(selected), [selected])

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formEl = e.currentTarget
    const data = new FormData(formEl)
    // Empty optional fields are left out: the form builder rejects empty values.
    const submissionData = ['fullName', 'phone', 'email', 'program', 'message']
      .map((field) => ({ field, value: String(data.get(field) || '').trim() }))
      .filter((entry) => entry.value)

    setStatus('sending')
    try {
      const res = await fetch(`${getClientSideURL()}/api/form-submissions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ form: formID, submissionData }),
      })
      if (!res.ok) throw new Error(String(res.status))
      formEl.reset()
      setProgram(selected)
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }

  return (
    <form className={`${shared.form} ${shared.formGrid} ${styles.form}`} onSubmit={onSubmit}>
      <input name="fullName" required placeholder={labels.name} aria-label="Full name" autoComplete="name" />
      <input
        name="phone"
        type="tel"
        required
        placeholder={labels.phone}
        aria-label="Phone number"
        autoComplete="tel"
      />
      <input
        name="email"
        type="email"
        className={shared.full}
        placeholder={labels.email}
        aria-label="Email"
        autoComplete="email"
      />
      <select
        name="program"
        className={shared.full}
        aria-label="Program"
        value={program}
        onChange={(e) => setProgram(e.target.value)}
      >
        <option value="">{labels.program}</option>
        {groups.map((g) => (
          <optgroup key={g.group} label={g.group}>
            {g.options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      <textarea name="message" className={shared.full} placeholder={labels.message} aria-label="Message" />
      <button
        className={`${shared.btn} ${shared.full} ${styles.submit}`}
        type="submit"
        disabled={status === 'sending'}
      >
        {status === 'sending' ? 'Sending…' : labels.button} <i>→</i>
      </button>
      {(status === 'sent' || status === 'error') && (
        <div className={`${shared.full} ${styles.status}`} role="status">
          {status === 'sent' ? labels.success : labels.error}
        </div>
      )}
    </form>
  )
}
