'use client'

import { useRouter } from 'next/navigation'
import React, { useState } from 'react'

import shared from '../shared/styles.module.css'
import styles from './styles.module.css'

type Props = {
  countries: string[]
  destinationPlaceholder: string
  levels: string[]
  defaultLevel: string
  fields: string[]
  buttonLabel: string
  submitURL: string
}

export function CourseFinderForm(props: Props) {
  const router = useRouter()
  const [country, setCountry] = useState('')
  const [level, setLevel] = useState(
    props.levels.includes(props.defaultLevel) ? props.defaultLevel : props.levels[0] || '',
  )
  const [field, setField] = useState(props.fields[0] || '')

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const url = props.submitURL || '#contact'
    if (url.startsWith('#')) {
      window.location.hash = url.slice(1)
      return
    }
    const params = new URLSearchParams()
    if (country) params.set('country', country)
    if (level) params.set('level', level)
    if (field) params.set('field', field)
    const query = params.toString()
    router.push(query ? `${url}${url.includes('?') ? '&' : '?'}${query}` : url)
  }

  return (
    <form className={`${shared.form} ${shared.formGrid}`} onSubmit={onSubmit}>
      <select aria-label="Destination" value={country} onChange={(e) => setCountry(e.target.value)}>
        <option value="">{props.destinationPlaceholder}</option>
        {props.countries.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>
      <select aria-label="Level" value={level} onChange={(e) => setLevel(e.target.value)}>
        {props.levels.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </select>
      <select
        className={shared.full}
        aria-label="Field"
        value={field}
        onChange={(e) => setField(e.target.value)}
      >
        {props.fields.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </select>
      <button className={`${shared.btn} ${shared.full} ${styles.submit}`} type="submit">
        {props.buttonLabel} <i>→</i>
      </button>
    </form>
  )
}
