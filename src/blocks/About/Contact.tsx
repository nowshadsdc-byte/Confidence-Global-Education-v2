import React from 'react'

import type { AboutContactBlock } from '@/payload-types'
import { getServerSideURL } from '@/utilities/getURL'

import { ContactForm } from '../Home/HomeContact/Form'
import contactStyles from '../Home/HomeContact/styles.module.css'
import { getHomeDestinations } from '../Home/shared/getHomeDestinations'
import { Reveal } from '../Home/shared/Reveal'
import shared from '../Home/shared/styles.module.css'
import { aboutSocialPlatforms } from './configs'
import { LineIcon, SocialIcon } from './shared/icons'
import s from './styles.module.css'

const platformLabel = (value: string) =>
  aboutSocialPlatforms.find((p) => p.value === value)?.label || value

const withProtocol = (url: string) => (/^[a-z]+:/i.test(url) ? url : `https://${url}`)

export async function AboutContactSection(props: AboutContactBlock) {
  const { eyebrow, heading, headingHighlight, description, address, directions, form } = props
  const phones = props.phones || []
  const emails = props.emails || []
  const websites = props.websites || []
  const socials = props.socials || []
  const saveTo = form?.saveTo
  const formID = saveTo && typeof saveTo === 'object' ? saveTo.id : saveTo
  const destinations = props.showForm ? await getHomeDestinations() : []

  // Organisation details for search engines, built from the same editable fields.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: 'Confidence Global Education',
    url: getServerSideURL(),
    ...(address ? { address: address.replace(/\s*\n\s*/g, ', ') } : {}),
    ...(phones.length ? { telephone: phones.map((p) => p.number) } : {}),
    ...(emails.length ? { email: emails[0].email } : {}),
    ...(socials.length ? { sameAs: socials.map((x) => withProtocol(x.url)) } : {}),
  }

  return (
    <Reveal as="section" id="contact" className={s.contactWrap}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <div className={contactStyles.ct}>
        <div className={`${shared.w} ${s.contactGrid} ${props.showForm ? '' : s.contactSingle}`}>
          <div className={s.contactInfo}>
            {eyebrow && <span className={`${shared.mono} ${contactStyles.eyebrow}`}>{eyebrow}</span>}
            <h2 className={contactStyles.title}>
              {heading}
              {headingHighlight && (
                <>
                  {' '}
                  <em className={s.redEm}>{headingHighlight}</em>
                </>
              )}
            </h2>
            {description && <p className={contactStyles.text}>{description}</p>}

            <ul className={s.infoList}>
              {address && (
                <li>
                  <span className={s.infoIcon}>
                    <LineIcon name="pin" />
                  </span>
                  <div>
                    <b>Office</b>
                    <address>{address}</address>
                    {directions?.url && (
                      <a href={directions.url} target="_blank" rel="noopener" className={s.infoLink}>
                        {directions.label || 'Get directions'} →
                      </a>
                    )}
                  </div>
                </li>
              )}
              {phones.length > 0 && (
                <li>
                  <span className={s.infoIcon}>
                    <LineIcon name="phone" />
                  </span>
                  <div>
                    <b>Phone</b>
                    <div className={s.phones}>
                      {phones.map((phone, i) =>
                        phone.link ? (
                          <a key={phone.id || i} href={phone.link}>
                            {phone.number}
                          </a>
                        ) : (
                          <span key={phone.id || i}>{phone.number}</span>
                        ),
                      )}
                    </div>
                  </div>
                </li>
              )}
              {emails.length > 0 && (
                <li>
                  <span className={s.infoIcon}>
                    <LineIcon name="mail" />
                  </span>
                  <div>
                    <b>Email</b>
                    {emails.map((item, i) => (
                      <a key={item.id || i} href={`mailto:${item.email}`}>
                        {item.email}
                      </a>
                    ))}
                  </div>
                </li>
              )}
              {websites.length > 0 && (
                <li>
                  <span className={s.infoIcon}>
                    <LineIcon name="link" />
                  </span>
                  <div>
                    <b>Website</b>
                    {websites.map((site, i) => (
                      <a key={site.id || i} href={withProtocol(site.url)} target="_blank" rel="noopener">
                        {site.label}
                      </a>
                    ))}
                  </div>
                </li>
              )}
            </ul>

            {socials.length > 0 && (
              <div className={s.socials}>
                {socials.map((item, i) => (
                  <a
                    key={item.id || i}
                    href={withProtocol(item.url)}
                    target="_blank"
                    rel="noopener"
                    aria-label={platformLabel(item.platform)}
                    title={platformLabel(item.platform)}
                  >
                    <SocialIcon name={item.platform} />
                  </a>
                ))}
              </div>
            )}
          </div>

          {props.showForm && (
            <div className={s.formCard}>
              {form?.title && <h3>{form.title}</h3>}
              <ContactForm
                countries={destinations.map((d) => d.name)}
                namePlaceholder={form?.namePlaceholder || 'Full name'}
                contactPlaceholder={form?.contactPlaceholder || 'Phone or email'}
                destinationPlaceholder={form?.destinationPlaceholder || 'Preferred destination'}
                messagePlaceholder={form?.messagePlaceholder || 'Tell us about your plans'}
                buttonLabel={form?.buttonLabel || 'Request a consultation'}
                successMessage={form?.successMessage || 'Thank you — we’ll be in touch shortly.'}
                errorMessage={
                  form?.errorMessage ||
                  'Sorry, we couldn’t send your request. Please try again or call us.'
                }
                formID={formID || null}
              />
            </div>
          )}
        </div>
      </div>
    </Reveal>
  )
}
