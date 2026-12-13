'use client'

import React, { useState } from 'react'

import { getClientSideURL } from '@/utilities/getURL'

import shared from '../shared/styles.module.css'
import styles from './styles.module.css'

type Props = {
  countries: string[]
  namePlaceholder: string
  contactPlaceholder: string
  destinationPlaceholder: string
  messagePlaceholder: string
  buttonLabel: string
  successMessage: string
  errorMessage: string
  /** Form (form builder) that stores the submissions. Without it nothing is sent (demo mode). */
  formID?: number | string | null
}

/**
 * Contact form. With a form selected in the admin, messages are stored under Form Submissions;
 * without one it behaves like the original page in demo mode (only the thank-you message).
 */
export function ContactForm(props: Props) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formEl = e.currentTarget

    if (!props.formID) {
      formEl.reset()
      setStatus('sent')
      return
    }

    const data = new FormData(formEl)
    // Empty optional fields are left out: the form builder rejects empty values.
    const submissionData = ['name', 'contact', 'destination', 'message']
      .map((field) => ({ field, value: String(data.get(field) || '').trim() }))
      .filter((entry) => entry.value)

    setStatus('sending')
    try {
      const res = await fetch(`${getClientSideURL()}/api/form-submissions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ form: props.formID, submissionData }),
      })
      if (!res.ok) throw new Error(String(res.status))
      formEl.reset()
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }

  return (
    <form className={`${shared.form} ${shared.formGrid}`} onSubmit={onSubmit}>
      <input required placeholder={props.namePlaceholder} aria-label="Name" name="name" />
      <input required placeholder={props.contactPlaceholder} aria-label="Contact" name="contact" />
      <select className={shared.full} aria-label="Destination" name="destination" defaultValue="">
        <option value="">{props.destinationPlaceholder}</option>
        {props.countries.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>
      <textarea
        className={shared.full}
        placeholder={props.messagePlaceholder}
        aria-label="Message"
        name="message"
      />
      <button
        className={`${shared.btn} ${shared.full} ${styles.submit}`}
        type="submit"
        disabled={status === 'sending'}
      >
        {status === 'sending' ? 'Sending…' : props.buttonLabel} <i>→</i>
      </button>
      {(status === 'sent' || status === 'error') && (
        <div className={`${shared.full} ${styles.ok}`} role="status">
          {status === 'sent' ? props.successMessage : props.errorMessage}
        </div>
      )}
    </form>
  )
}
