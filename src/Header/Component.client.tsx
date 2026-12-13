'use client'

import Image from 'next/image'
import Link from 'next/link'
import React, { useEffect, useState } from 'react'

import type { Header } from '@/payload-types'

import { useTheme } from '@/providers/Theme'
import styles from './styles.module.css'
import { HeaderNav } from './Nav'

type ThemeMode = 'system' | 'light' | 'dark'

interface HeaderClientProps {
  data: Header
}

function ThemeIcon({ mode }: { mode: ThemeMode }) {
  if (mode === 'light') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    )
  }

  if (mode === 'system') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="4" width="18" height="12" rx="2" />
        <path d="M8 20h8M12 16v4" />
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  )
}

export const HeaderClient: React.FC<HeaderClientProps> = ({ data }) => {
  const [themeMode, setThemeMode] = useState<ThemeMode>('system')
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { setTheme } = useTheme()

  const brand = data.brand
  const actions = data.headerActions
  const options = data.headerOptions
  const logo = brand.logo && typeof brand.logo === 'object' ? brand.logo : null
  const logoURL = logo?.url || '/logo.png'
  const logoAlt = logo?.alt || brand.brandName || 'CGE'
  const menuItems = data.navigation?.items || []
  const enableMobileMenu = options?.enableMobileMenu !== false
  const enableThemeSwitcher = options?.enableThemeSwitcher !== false

  useEffect(() => {
    const savedTheme = window.localStorage.getItem('payload-theme')
    if (savedTheme === 'light' || savedTheme === 'dark') setThemeMode(savedTheme)

    const updateScrollState = () => setScrolled(window.scrollY > 30)
    updateScrollState()
    window.addEventListener('scroll', updateScrollState, { passive: true })

    return () => window.removeEventListener('scroll', updateScrollState)
  }, [])

  if (options?.enableHeader === false) return null

  const changeTheme = (mode: ThemeMode) => {
    setThemeMode(mode)
    setTheme(mode === 'system' ? null : mode)
  }

  const cycleTheme = () => {
    const modes: ThemeMode[] = ['system', 'light', 'dark']
    changeTheme(modes[(modes.indexOf(themeMode) + 1) % modes.length])
  }

  const closeMenu = () => setMenuOpen(false)

  return (
    <>
      <nav
        className={`${styles.header} ${scrolled ? styles.scrolled : ''}`}
        aria-label="Main navigation"
      >
        <div className={styles.wrapper}>
          <div className={styles.pill}>
            <Link className={styles.logo} href={brand.logoLink || '/'} onClick={closeMenu}>
              <Image
                src={logoURL}
                alt={logoAlt}
                width={logo?.width || 236}
                height={logo?.height || 100}
                priority
                unoptimized
                className={styles.logoImage}
              />
              {brand.brandName && <span className={styles.brandName}>{brand.brandName}</span>}
            </Link>

            <div
              id="header-menu"
              className={[
                styles.links,
                menuOpen ? styles.linksOpen : '',
                !enableMobileMenu ? styles.linksStatic : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <HeaderNav items={menuItems} linkClassName={styles.navLink} onNavigate={closeMenu} />

              {enableThemeSwitcher && (
                <div
                  className={`${styles.themeButtons} ${styles.themeButtonsMobile}`}
                  role="group"
                  aria-label="Colour theme"
                >
                  {(['light', 'system', 'dark'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      data-theme-mode={mode}
                      aria-pressed={themeMode === mode}
                      aria-label={`${mode === 'system' ? 'System' : mode} mode`}
                      title={mode === 'system' ? 'System' : mode}
                      onClick={() => changeTheme(mode)}
                    >
                      <ThemeIcon mode={mode} />
                    </button>
                  ))}
                </div>
              )}

              {actions?.studentLoginButtonText && actions.studentLoginURL && (
                <Link
                  className={`${styles.button} ${styles.loginButton} ${styles.mobileAction}`}
                  href={actions.studentLoginURL}
                  onClick={closeMenu}
                >
                  <UserIcon />
                  {actions.studentLoginButtonText}
                </Link>
              )}
              {actions?.freeConsultationButtonText && actions.freeConsultationURL && (
                <Link
                  className={`${styles.button} ${styles.mobileAction}`}
                  href={actions.freeConsultationURL}
                  onClick={closeMenu}
                >
                  {actions.freeConsultationButtonText} <span aria-hidden="true">→</span>
                </Link>
              )}
            </div>

            {enableThemeSwitcher && (
              <button
                className={styles.themeCycle}
                type="button"
                aria-label={`Theme: ${themeMode}. Tap to change`}
                onClick={cycleTheme}
              >
                <ThemeIcon mode={themeMode} />
              </button>
            )}

            {enableMobileMenu && actions?.studentLoginButtonText && actions.studentLoginURL && (
              <Link
                className={styles.studentIcon}
                href={actions.studentLoginURL}
                aria-label={actions.studentLoginButtonText}
                title={actions.studentLoginButtonText}
              >
                <UserIcon size={20} />
              </Link>
            )}

            {enableMobileMenu && (
              <button
                className={styles.menuButton}
                id="mobile-menu-toggle"
                type="button"
                aria-label="Menu"
                aria-controls="header-menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((isOpen) => !isOpen)}
              >
                Menu
              </button>
            )}

            {enableThemeSwitcher && (
              <div
                className={`${styles.themeButtons} ${styles.themeButtonsDesktop}`}
                role="group"
                aria-label="Colour theme"
              >
                {(['light', 'system', 'dark'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    data-theme-mode={mode}
                    aria-pressed={themeMode === mode}
                    aria-label={`${mode === 'system' ? 'System' : mode} mode`}
                    title={mode === 'system' ? 'System' : mode}
                    onClick={() => changeTheme(mode)}
                  >
                    <ThemeIcon mode={mode} />
                  </button>
                ))}
              </div>
            )}

            {actions?.studentLoginButtonText && actions.studentLoginURL && (
              <Link
                className={`${styles.button} ${styles.loginButton} ${styles.desktopAction}`}
                href={actions.studentLoginURL}
              >
                <UserIcon />
                {actions.studentLoginButtonText}
              </Link>
            )}
            {actions?.freeConsultationButtonText && actions.freeConsultationURL && (
              <Link
                className={`${styles.button} ${styles.desktopAction}`}
                href={actions.freeConsultationURL}
              >
                {actions.freeConsultationButtonText} <span aria-hidden="true">→</span>
              </Link>
            )}
          </div>
        </div>
      </nav>
      <div className={styles.spacer} aria-hidden="true" />
    </>
  )
}

function UserIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
    </svg>
  )
}
