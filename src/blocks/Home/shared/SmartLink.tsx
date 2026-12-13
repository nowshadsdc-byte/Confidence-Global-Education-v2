import Link from 'next/link'
import React from 'react'

type Props = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  href: string
  children: React.ReactNode
}

/** Internal paths use Next.js links; hashes and external URLs use a plain anchor. */
export function SmartLink({ href, children, ...rest }: Props) {
  if (href.startsWith('/') && !href.startsWith('//')) {
    return (
      <Link href={href} {...rest}>
        {children}
      </Link>
    )
  }

  const external = /^https?:\/\//.test(href)
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener' } : {})}
      {...rest}
    >
      {children}
    </a>
  )
}
