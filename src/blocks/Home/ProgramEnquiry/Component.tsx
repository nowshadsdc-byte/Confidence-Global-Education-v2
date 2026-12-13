import React from 'react'

import type { ProgramEnquiryBlock } from '@/payload-types'

import { getProgramOptions } from '../shared/getPrograms'
import { programOptionLabel, type SectionContext } from '../shared/programTypes'
import shared from '../shared/styles.module.css'
import { EnquiryForm } from './Form'
import styles from './styles.module.css'

type Props = ProgramEnquiryBlock & { context?: SectionContext }

/** The one enquiry form of the site: on a program page that program is selected by default. */
export async function ProgramEnquirySection(props: Props) {
  const { eyebrow, heading, description, form, labels } = props
  const formID = typeof form === 'object' && form ? form.id : form
  const program = props.context?.program
  const groups = await getProgramOptions()
  const selected = program
    ? programOptionLabel({
        program: program.program,
        university: program.university,
        city: program.city,
        country: program.destination?.name,
      })
    : ''

  return (
    <section className={styles.wrap} id="apply">
      <div className={styles.box}>
        <div className={`${shared.w} ${styles.grid}`}>
          <div>
            {eyebrow && <span className={`${shared.mono} ${styles.eyebrow}`}>{eyebrow}</span>}
            <h2 className={styles.title}>{heading}</h2>
            {description && <p className={styles.text}>{description}</p>}
            {program && (
              <div className={styles.selected}>
                <span className={shared.mono}>Selected program</span>
                <b>{program.program}</b>
                <span>
                  {[program.university, program.city, program.destination?.name].filter(Boolean).join(', ')}
                </span>
              </div>
            )}
          </div>
          {formID ? (
            <EnquiryForm
              formID={formID}
              groups={groups}
              selected={selected}
              labels={{
                name: labels?.name || 'Full name',
                phone: labels?.phone || 'Phone number',
                email: labels?.email || 'Email (optional)',
                program: labels?.program || 'Select a program',
                message: labels?.message || 'Tell us about your plans (optional)',
                button: labels?.button || 'Send application',
                success: labels?.success || 'Thank you — we’ll be in touch shortly.',
                error: labels?.error || 'Sorry, we couldn’t send your request. Please try again.',
              }}
            />
          ) : null}
        </div>
      </div>
    </section>
  )
}
