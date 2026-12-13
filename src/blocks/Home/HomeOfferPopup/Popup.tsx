'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'

import styles from './styles.module.css'

type Props = {
  imageURL: string
  imageAlt: string
  buttonLabel: string
  link: string
  delaySeconds: number
  mobileDelaySeconds: number
  /** In preview the popup is shown on every page load, so editors can check it. */
  preview?: boolean
}

const SEEN_KEY = 'cgePop'

const markSeen = () => {
  try {
    sessionStorage.setItem(SEEN_KEY, '1')
  } catch {
    /* storage unavailable */
  }
}

/** Shows the offer once per browser session after a short delay, like the original page. */
export function OfferPopup({
  imageURL,
  imageAlt,
  buttonLabel,
  link,
  delaySeconds,
  mobileDelaySeconds,
  preview = false,
}: Props) {
  const [mounted, setMounted] = useState(false)
  const [visible, setVisible] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    let seen: string | null = null
    try {
      seen = sessionStorage.getItem(SEEN_KEY)
    } catch {
      seen = null
    }
    if (seen && !preview) return
    const delay = (window.innerWidth < 700 ? mobileDelaySeconds : delaySeconds) * 1000
    const timer = window.setTimeout(() => {
      setMounted(true)
      requestAnimationFrame(() => setVisible(true))
    }, delay)
    return () => window.clearTimeout(timer)
  }, [delaySeconds, mobileDelaySeconds, preview])

  const close = useCallback(() => {
    if (!preview) markSeen()
    setVisible(false)
    window.setTimeout(() => setMounted(false), 400)
  }, [preview])

  useEffect(() => {
    if (!mounted) return
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mounted, close])

  if (!mounted) return null

  const content = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={imageURL} alt={imageAlt} />
      {buttonLabel && (
        <span className={styles.pb}>
          {buttonLabel} <i>→</i>
        </span>
      )}
    </>
  )

  return (
    <div
      className={`${styles.pop} ${visible ? styles.in : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Special offer"
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className={styles.pc}>
        <button ref={closeRef} className={styles.px} type="button" aria-label="Close offer" onClick={close}>
          ×
        </button>
        {link ? (
          <a className={styles.pa} href={link} onClick={close}>
            {content}
          </a>
        ) : (
          <div className={styles.pa}>{content}</div>
        )}
      </div>
    </div>
  )
}
