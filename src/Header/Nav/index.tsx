'use client'

import React from 'react'

import type { Header as HeaderType } from '@/payload-types'

import Link from 'next/link'

type HeaderNavItem = NonNullable<NonNullable<HeaderType['navigation']>['items']>[number]

interface HeaderNavProps {
  items: HeaderNavItem[]
  linkClassName: string
  onNavigate: () => void
}

export const HeaderNav: React.FC<HeaderNavProps> = ({ items, linkClassName, onNavigate }) => (
  <>
    {items
      .filter((item) => item.active !== false)
      .slice()
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
      .map((item, index) => (
        <Link
          key={item.id || `${item.label}-${index}`}
          className={linkClassName}
          href={item.url}
          target={item.openInNewTab ? '_blank' : undefined}
          rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
          onClick={onNavigate}
        >
          {item.label}
        </Link>
      ))}
  </>
)
