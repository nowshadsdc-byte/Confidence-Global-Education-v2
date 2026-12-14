import React from 'react'

import type {
  AboutHeroBlock,
  AboutIntroBlock,
  AboutLeadershipBlock,
  AboutTeamBlock,
  AboutVisionMissionBlock,
  AboutWhatWeDoBlock,
} from '@/payload-types'

import { Reveal } from '../Home/shared/Reveal'
import { SmartLink } from '../Home/shared/SmartLink'
import shared from '../Home/shared/styles.module.css'
import { Photo, initials, mediaOf, toParagraphs } from './shared/helpers'
import { LineIcon } from './shared/icons'
import s from './styles.module.css'

/** A heading with its optional red end, e.g. "Meet our <em>team</em>". */
function Title({ heading, highlight }: { heading: string; highlight?: string | null }) {
  return (
    <>
      {heading}
      {highlight && (
        <>
          {' '}
          <em>{highlight}</em>
        </>
      )}
    </>
  )
}

/** Small mono label above a heading. */
function Eyebrow({ text, className = '' }: { text?: string | null; className?: string }) {
  if (!text) return null
  return <span className={`${shared.mono} ${s.eyebrow} ${className}`}>{text}</span>
}

const pad = (n: number) => String(n).padStart(2, '0')

/* ------------------------------------------------------------------ Hero */

export function AboutHeroSection(props: AboutHeroBlock) {
  const { eyebrow, heading, headingHighlight, description, tagline, primaryButton, secondaryButton } =
    props
  const image = mediaOf(props.image)
  const highlights = props.highlights || []

  return (
    <header className={s.hero}>
      <div className={`${s.blob} ${s.blobRed}`} aria-hidden="true" />
      <div className={`${s.blob} ${s.blobBlue}`} aria-hidden="true" />
      <div className={`${shared.w} ${s.heroGrid} ${image ? '' : s.heroSingle}`}>
        <div className={s.heroText}>
          <Eyebrow text={eyebrow} className={s.pill} />
          <h1 className={s.heroTitle}>
            <Title heading={heading} highlight={headingHighlight} />
          </h1>
          {description && <p className={s.lead}>{description}</p>}
          {(primaryButton?.url || secondaryButton?.url) && (
            <div className={s.actions}>
              {primaryButton?.url && (
                <SmartLink href={primaryButton.url} className={`${shared.btn} ${s.btnRed}`}>
                  {primaryButton.label} <i>→</i>
                </SmartLink>
              )}
              {secondaryButton?.url && (
                <SmartLink
                  href={secondaryButton.url}
                  className={`${shared.btn} ${shared.btnOutline}`}
                >
                  {secondaryButton.label}
                </SmartLink>
              )}
            </div>
          )}
          {highlights.length > 0 && (
            <dl className={s.highlights}>
              {highlights.map((item, i) => (
                <div key={item.id || i}>
                  <dt className={shared.mono}>{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        {image && (
          <div className={s.heroMedia}>
            <svg className={s.heroRing} viewBox="0 0 400 400" aria-hidden="true">
              <circle cx="200" cy="200" r="196" />
            </svg>
            <div className={s.heroFrame}>
              <Photo
                image={image}
                alt={heading}
                priority
                sizes="(max-width: 960px) 92vw, 46vw"
              />
            </div>
            {tagline && (
              <div className={s.heroBadge}>
                <span className={s.badgeDot} aria-hidden="true" />
                {tagline}
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  )
}

/* ------------------------------------------------------------- Who we are */

export function AboutIntroSection(props: AboutIntroBlock) {
  const { eyebrow, heading, headingHighlight, body } = props
  const image = mediaOf(props.image)
  const values = props.values || []
  const [lead, ...rest] = toParagraphs(body)

  return (
    <Reveal as="section" id="who-we-are" className={shared.section}>
      <div className={`${shared.w} ${s.introGrid} ${image ? '' : s.introSingle}`}>
        {image && (
          <div className={`${s.introMedia} ${shared.rv}`}>
            <div className={s.frame}>
              <Photo image={image} alt={heading} sizes="(max-width: 960px) 92vw, 40vw" />
            </div>
            <span className={s.introStamp} aria-hidden="true">
              <LineIcon name="globe" />
            </span>
          </div>
        )}
        <div>
          <Eyebrow text={eyebrow} className={shared.rv} />
          <h2 className={`${s.h2} ${shared.rv}`}>
            <Title heading={heading} highlight={headingHighlight} />
          </h2>
          {lead && <p className={`${s.introLead} ${shared.rv}`}>{lead}</p>}
          {rest.map((p, i) => (
            <p key={i} className={`${s.body} ${shared.rv}`}>
              {p}
            </p>
          ))}
          {values.length > 0 && (
            <ul className={`${s.tags} ${shared.rv}`}>
              {values.map((value, i) => (
                <li key={value.id || i}>{value.label}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Reveal>
  )
}

/* ------------------------------------------------------ Mission & Vision */

export function AboutVisionMissionSection(props: AboutVisionMissionBlock) {
  const { eyebrow, heading, headingHighlight } = props
  const items = props.items || []

  return (
    <Reveal as="section" id="mission-vision" className={s.band}>
      <div className={shared.w}>
        <div className={s.head}>
          <Eyebrow text={eyebrow} className={shared.rv} />
          <h2 className={`${s.h2} ${shared.rv}`}>
            <Title heading={heading} highlight={headingHighlight} />
          </h2>
        </div>
        <div className={s.mvList}>
          {items.map((item, i) => {
            const image = mediaOf(item.image)
            return (
              <article
                key={item.id || i}
                className={`${s.mvItem} ${image ? '' : s.mvNoImage} ${shared.rv}`}
              >
                {image && (
                  <div className={s.mvMedia}>
                    <Photo image={image} alt={item.title} sizes="(max-width: 960px) 92vw, 45vw" />
                  </div>
                )}
                <div className={s.mvText}>
                  <span className={s.num}>{pad(i + 1)}</span>
                  <h3>{item.title}</h3>
                  <ul className={s.points}>
                    {toParagraphs(item.body).map((p, j) => (
                      <li key={j}>{p}</li>
                    ))}
                  </ul>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </Reveal>
  )
}

/* ------------------------------------------------------------ Leadership */

export function AboutLeadershipSection(props: AboutLeadershipBlock) {
  const { eyebrow, heading, headingHighlight, description } = props
  const leaders = props.leaders || []
  const readMore = props.readMoreLabel || 'Read the full message'

  return (
    <Reveal as="section" id="leadership" className={shared.section}>
      <div className={shared.w}>
        <div className={`${s.head} ${s.headSplit}`}>
          <div>
            <Eyebrow text={eyebrow} className={shared.rv} />
            <h2 className={`${s.h2} ${shared.rv}`}>
              <Title heading={heading} highlight={headingHighlight} />
            </h2>
          </div>
          {description && <p className={`${s.body} ${shared.rv}`}>{description}</p>}
        </div>
        <div className={s.leaders}>
          {leaders.map((leader, i) => {
            const photo = mediaOf(leader.photo)
            const [first, ...more] = toParagraphs(leader.message)
            return (
              <article
                key={leader.id || i}
                className={`${s.leader} ${photo ? '' : s.leaderNoPhoto} ${shared.rv}`}
              >
                {photo && (
                  <figure className={s.leaderPhoto}>
                    <Photo
                      image={photo}
                      alt={`${leader.name}, ${leader.role}`}
                      sizes="(max-width: 960px) 92vw, 34vw"
                    />
                    <figcaption>
                      <b>{leader.name}</b>
                      <span>{leader.role}</span>
                    </figcaption>
                  </figure>
                )}
                <div className={s.letter}>
                  {leader.label && <span className={s.letterLabel}>{leader.label}</span>}
                  {leader.quote && (
                    <blockquote className={s.quote}>
                      <p>{leader.quote}</p>
                    </blockquote>
                  )}
                  {first && <p className={s.body}>{first}</p>}
                  {more.length > 0 && (
                    <details className={s.more}>
                      <summary>
                        <span>{readMore}</span>
                        <i aria-hidden="true">+</i>
                      </summary>
                      {more.map((p, j) => (
                        <p key={j} className={s.body}>
                          {p}
                        </p>
                      ))}
                    </details>
                  )}
                  <p className={s.sign}>
                    <b>{leader.name}</b>
                    <span className={shared.mono}>{leader.role}</span>
                  </p>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </Reveal>
  )
}

/* ------------------------------------------------------------ What we do */

export function AboutWhatWeDoSection(props: AboutWhatWeDoBlock) {
  const { eyebrow, heading, headingHighlight, body } = props
  const services = props.services || []

  return (
    <Reveal as="section" id="what-we-do" className={s.band}>
      <div className={`${shared.w} ${s.wwdGrid}`}>
        <div className={s.wwdIntro}>
          <Eyebrow text={eyebrow} className={shared.rv} />
          <h2 className={`${s.h2} ${shared.rv}`}>
            <Title heading={heading} highlight={headingHighlight} />
          </h2>
          {toParagraphs(body).map((p, i) => (
            <p key={i} className={`${s.body} ${shared.rv}`}>
              {p}
            </p>
          ))}
        </div>
        <ol className={s.services}>
          {services.map((service, i) => (
            <li key={service.id || i} className={`${s.service} ${shared.rv}`}>
              <div className={s.serviceTop}>
                <span className={s.serviceIcon}>
                  <LineIcon name={service.icon || 'cap'} />
                </span>
                <span className={s.num}>{pad(i + 1)}</span>
              </div>
              <h3>{service.title}</h3>
              {service.description && <p>{service.description}</p>}
            </li>
          ))}
        </ol>
      </div>
    </Reveal>
  )
}

/* ------------------------------------------------------------------ Team */

export function AboutTeamSection(props: AboutTeamBlock) {
  const { eyebrow, heading, headingHighlight, description } = props
  const members = props.members || []

  return (
    <Reveal as="section" id="team" className={shared.section}>
      <div className={shared.w}>
        <div className={`${s.head} ${s.headSplit}`}>
          <div>
            <Eyebrow text={eyebrow} className={shared.rv} />
            <h2 className={`${s.h2} ${shared.rv}`}>
              <Title heading={heading} highlight={headingHighlight} />
            </h2>
          </div>
          {description && <p className={`${s.body} ${shared.rv}`}>{description}</p>}
        </div>
        <ul className={s.team}>
          {members.map((member, i) => {
            const photo = mediaOf(member.photo)
            return (
              <li key={member.id || i} className={`${s.member} ${shared.rv}`}>
                <div className={s.memberPhoto}>
                  {photo ? (
                    <Photo
                      image={photo}
                      alt={`${member.name}, ${member.jobTitle}`}
                      sizes="(max-width: 560px) 92vw, (max-width: 960px) 46vw, 300px"
                    />
                  ) : (
                    <span className={s.initials} aria-hidden="true">
                      {initials(member.name)}
                    </span>
                  )}
                </div>
                <h3>{member.name}</h3>
                <p className={shared.mono}>{member.jobTitle}</p>
              </li>
            )
          })}
        </ul>
      </div>
    </Reveal>
  )
}
