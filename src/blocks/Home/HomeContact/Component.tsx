import React from 'react'

import type { HomeContactBlock } from '@/payload-types'

import { getHomeDestinations } from '../shared/getHomeDestinations'
import shared from '../shared/styles.module.css'
import { ContactForm } from './Form'
import styles from './styles.module.css'

export async function HomeContactSection(props: HomeContactBlock) {
  const { eyebrow, heading, description, location, phones, facebook, form, saveTo } = props
  const formID = saveTo && typeof saveTo === 'object' ? saveTo.id : saveTo || null
  const destinations = await getHomeDestinations()
  const phoneList = phones || []

  return (
    <div className={styles.ct} id="contact">
      <div className={`${shared.w} ${styles.grid}`}>
        <div>
          {eyebrow && <span className={`${shared.mono} ${styles.eyebrow}`}>{eyebrow}</span>}
          <h2 className={styles.title}>{heading}</h2>
          <p className={styles.text}>
            {description}
            {location ? ` ${location}` : null}
            {phoneList.length > 0 && <br />}
            {phoneList.map((phone, i) => (
              <React.Fragment key={phone.id || i}>
                {i > 0 && ' · '}
                {phone.link ? <a href={phone.link}>{phone.number}</a> : phone.number}
              </React.Fragment>
            ))}
          </p>
          {facebook?.url && (
            <div className={styles.social}>
              <a
                className={styles.fb}
                href={facebook.url}
                target="_blank"
                rel="noopener"
                aria-label={facebook.label || 'Facebook'}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#1877F2"
                    d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"
                  />
                </svg>
                <span>{facebook.label}</span>
              </a>
            </div>
          )}
        </div>
        <ContactForm
          countries={destinations.map((d) => d.name)}
          namePlaceholder={form?.namePlaceholder || ''}
          contactPlaceholder={form?.contactPlaceholder || ''}
          destinationPlaceholder={form?.destinationPlaceholder || ''}
          messagePlaceholder={form?.messagePlaceholder || ''}
          buttonLabel={form?.buttonLabel || ''}
          successMessage={form?.successMessage || ''}
          errorMessage={
            form?.errorMessage || 'Sorry, we couldn’t send your request. Please try again or call us.'
          }
          formID={formID}
        />
      </div>
    </div>
  )
}
