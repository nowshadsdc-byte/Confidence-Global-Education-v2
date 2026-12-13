import { getCachedGlobal } from '@/utilities/getGlobals'
import type { Footer as FooterData } from '@/payload-types'
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import { defaultFooterData } from './config'
import styles from './styles.module.css'

export async function Footer() {
  const savedData = await getCachedGlobal('footer', 2)()
  const footerData: FooterData = {
    ...savedData,
    footerBrand: {
      ...defaultFooterData.footerBrand,
      ...savedData.footerBrand,
      socialMediaLinks:
        savedData.footerBrand?.socialMediaLinks ?? defaultFooterData.footerBrand.socialMediaLinks,
    },
    footerColumns: savedData.footerColumns ?? defaultFooterData.footerColumns,
    footerCopyright: {
      ...defaultFooterData.footerCopyright,
      ...savedData.footerCopyright,
    },
  }
  const footerBrand = footerData.footerBrand
  const logo = footerBrand?.footerLogo
  const logoMedia = logo && typeof logo === 'object' ? logo : null
  const logoURL = logoMedia?.url || '/logo_footer.png'
  const socialMediaLinks = footerBrand?.socialMediaLinks || []
  const columns = footerData.footerColumns || []
  const copyright = footerData.footerCopyright
  const currentYear = new Date().getFullYear()
  const copyrightYear =
    copyright?.useCurrentYear !== false ? currentYear : copyright?.copyrightYear || currentYear

  return (
    <footer className={styles.footer}>
      <div className={styles.wrapper}>
        <div className={styles.brandColumn}>
          <Image
            src={logoURL}
            alt={logoMedia?.alt || 'Website logo'}
            width={logoMedia?.width || 327}
            height={logoMedia?.height || 236}
            unoptimized
            className={styles.logo}
          />
          {socialMediaLinks
            .filter((item) => item.active !== false)
            .map((item, index) => {
              const icon = item.icon
              const iconMedia = icon && typeof icon === 'object' ? icon : null

              return (
                <Link
                  key={item.id || `${item.platform}-${index}`}
                  href={item.url}
                  target={item.openInNewTab ? '_blank' : undefined}
                  rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
                  aria-label={item.label}
                  className={styles.socialLink}
                >
                  {iconMedia?.url ? (
                    <Image
                      src={iconMedia.url}
                      alt=""
                      width={24}
                      height={24}
                      unoptimized
                      className={styles.socialIcon}
                    />
                  ) : item.platform === 'facebook' ? (
                    <FacebookIcon className={styles.socialIcon} />
                  ) : null}
                  <span>{item.label}</span>
                </Link>
              )
            })}
        </div>

        {columns.map((column, columnIndex) => {
          const destinationPages = column.destinationPages || []

          return (
            <nav
              key={column.id || `${column.columnTitle}-${columnIndex}`}
              className={styles.column}
              aria-label={column.columnTitle}
            >
              <div className={styles.columnTitle}>{column.columnTitle}</div>
              {(column.links || [])
                .filter((item) => item.active !== false)
                .map((item, linkIndex) => (
                  <Link
                    key={item.id || `${item.label}-${linkIndex}`}
                    className={styles.link}
                    href={item.url}
                  >
                    {item.label}
                  </Link>
                ))}
              {destinationPages.map((page, pageIndex) => {
                if (typeof page !== 'object' || !page?.slug) return null

                return (
                  <Link
                    key={page.id || `${page.slug}-${pageIndex}`}
                    className={styles.link}
                    href={`/${page.slug}`}
                  >
                    {page.title}
                  </Link>
                )
              })}
            </nav>
          )
        })}
      </div>

      <div className={styles.copyright}>
        {copyright?.copyrightText && (
          <p className={styles.copyrightLine}>
            © {copyrightYear} {copyright.copyrightText}
          </p>
        )}
        {copyright?.footerCreditText && (
          <p className={styles.copyrightLine}>{copyright.footerCreditText}</p>
        )}
        {(copyright?.builtByText || copyright?.creditBrandName) && (
          <p className={styles.copyrightLine}>
            {copyright.builtByText}
            {copyright.builtByText && copyright.creditBrandName ? ' ' : ''}
            {copyright.creditBrandName &&
              (copyright.creditURL ? (
                <Link className={styles.creditLink} href={copyright.creditURL}>
                  {copyright.creditBrandName}
                </Link>
              ) : (
                copyright.creditBrandName
              ))}
          </p>
        )}
      </div>
    </footer>
  )
}

function FacebookIcon({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="#1877F2"
        d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"
      />
    </svg>
  )
}
