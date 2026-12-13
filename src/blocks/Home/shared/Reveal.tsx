'use client'

import React, { useEffect, useRef } from 'react'

import shared from './styles.module.css'

type Props = React.HTMLAttributes<HTMLElement> & {
  as?: 'section' | 'div' | 'header'
  children: React.ReactNode
}

/**
 * Wraps a section and fades in every child that has the shared `rv` class when it
 * scrolls into view. Numbers marked with `data-n` count up, as in the original page.
 *
 * Content added or changed later (for example while editing in Live Preview) is picked
 * up as well: new items are revealed and changed numbers are updated.
 */
export function Reveal({ as = 'section', children, ...rest }: Props) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const root = ref.current
    if (!root) return

    const timers = new Map<HTMLElement, number>()
    const shown = new WeakSet<HTMLElement>()

    const countUp = (counter: HTMLElement) => {
      window.clearInterval(timers.get(counter))
      const target = Number(counter.dataset.n) || 0
      let step = 0
      counter.textContent = '0'
      if (target <= 0) return
      const id = window.setInterval(
        () => {
          step += 1
          counter.textContent = String(Math.min(target, step))
          if (step >= target) window.clearInterval(id)
        },
        target > 6 ? 90 : 300,
      )
      timers.set(counter, id)
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          const el = entry.target as HTMLElement
          el.classList.add(shared.in)
          io.unobserve(el)
          if (shown.has(el)) return
          shown.add(el)
          el.querySelectorAll<HTMLElement>('[data-n]').forEach(countUp)
        })
      },
      { threshold: 0.15 },
    )

    const watch = () => {
      root.querySelectorAll<HTMLElement>(`.${shared.rv}`).forEach((el, i) => {
        if (el.classList.contains(shared.in)) return
        el.style.transitionDelay = `${(i % 4) * 0.08}s`
        io.observe(el)
      })
    }

    watch()

    // React may add items or reset their class names when the content changes.
    const mo = new MutationObserver((mutations) => {
      let rewatch = false
      mutations.forEach((m) => {
        if (m.type === 'attributes' && m.attributeName === 'data-n') {
          const counter = m.target as HTMLElement
          const item = counter.closest<HTMLElement>(`.${shared.rv}`)
          if (item && shown.has(item)) countUp(counter)
        } else {
          rewatch = true
        }
      })
      if (rewatch) watch()
    })
    mo.observe(root, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['class', 'data-n'],
    })

    return () => {
      mo.disconnect()
      io.disconnect()
      timers.forEach((id) => window.clearInterval(id))
    }
  }, [])

  const Tag = as as React.ElementType
  return (
    <Tag ref={ref} {...rest}>
      {children}
    </Tag>
  )
}
