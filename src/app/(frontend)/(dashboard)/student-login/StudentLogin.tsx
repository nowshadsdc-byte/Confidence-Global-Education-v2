'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'

import styles from './styles.module.css'

/*
 * Student portal: sign-in form + personal dashboard (ported from portal.html).
 *
 * Connection to the CRM API is set with public env vars (never put secrets here,
 * everything in this file is sent to the browser):
 *   NEXT_PUBLIC_PORTAL_API_BASE    e.g. https://api.confidenceglobaledu.com  ("" = demo mode)
 *   NEXT_PUBLIC_PORTAL_LOGIN_PATH  default /auth/login   POST {email, password} -> {token}
 *   NEXT_PUBLIC_PORTAL_ME_PATH     default /student/me   GET (Bearer token) -> StudentRecord
 * The API must return 401/403 for a bad or expired token, and only the
 * signed-in student's own record.
 */
const API = (process.env.NEXT_PUBLIC_PORTAL_API_BASE || '').replace(/\/+$/, '')
const LOGIN_PATH = process.env.NEXT_PUBLIC_PORTAL_LOGIN_PATH || '/auth/login'
const ME_PATH = process.env.NEXT_PUBLIC_PORTAL_ME_PATH || '/student/me'
const DEMO = !API
const TOKEN_KEY = 'cgeTok'
const PHONE = '+8801901643711'
const PHONE_LABEL = '+88 01901-643 711'

type StageStatus = 'paid' | 'due' | 'upcoming'

type Stage = {
  name: string
  amount: number | string
  dueDate?: string
  paidOn?: string
  status: StageStatus | string
}

type StudentRecord = {
  student?: { id?: string; name?: string; email?: string }
  program?: {
    name?: string
    university?: string
    country?: string
    city?: string
    level?: string
    intake?: string
    durationMonths?: number
    counselor?: string
  }
  currency?: string
  updatedAt?: string
  totalCost?: number | string
  stages?: Stage[]
}

class AuthError extends Error {}

const DEMO_ME: StudentRecord = {
  student: { id: 'CGE-2027-0142', name: 'Demo Student', email: 'demo@cge.test' },
  program: {
    name: 'MSc Computer Science',
    university: 'Sample University of Toronto',
    country: 'Canada',
    city: 'Toronto',
    level: 'Master’s',
    intake: 'Sep 2027',
    durationMonths: 24,
    counselor: 'Your CGE counselor',
  },
  currency: 'BDT',
  stages: [
    { name: 'Counselling & registration', amount: 10000, dueDate: '2026-10-05', paidOn: '2026-10-04', status: 'paid' },
    { name: 'Application & document processing', amount: 35000, dueDate: '2026-11-15', paidOn: '2026-11-14', status: 'paid' },
    { name: 'Offer letter & admission deposit', amount: 250000, dueDate: '2026-12-20', status: 'due' },
    { name: 'Visa processing & embassy fees', amount: 120000, dueDate: '2027-03-10', status: 'upcoming' },
    { name: 'First tuition instalment', amount: 900000, dueDate: '2027-06-30', status: 'upcoming' },
    { name: 'Travel, insurance & settlement support', amount: 85000, dueDate: '2027-08-01', status: 'upcoming' },
  ],
}

/* ---------- storage (sessionStorage: cleared when the tab closes) ---------- */
function getToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}
function setToken(v: string | null) {
  try {
    if (v == null) sessionStorage.removeItem(TOKEN_KEY)
    else sessionStorage.setItem(TOKEN_KEY, v)
  } catch {
    /* storage unavailable */
  }
}

/* ---------- api ---------- */
async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(API + path, {
    ...init,
    headers: { Accept: 'application/json', ...(init.headers || {}) },
  })
  if (res.status === 401 || res.status === 403) throw new AuthError('auth')
  if (!res.ok) throw new Error('http ' + res.status)
  return res.json() as Promise<T>
}

async function login(email: string, password: string): Promise<string> {
  if (DEMO) {
    await new Promise((r) => setTimeout(r, 500))
    if (email.toLowerCase() === 'demo@cge.test' && password === 'demo1234') return 'demo'
    throw new AuthError('auth')
  }
  const d = await api<{ token?: string }>(LOGIN_PATH, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  if (!d || !d.token) throw new Error('no token')
  return d.token
}

async function loadMe(token: string): Promise<StudentRecord> {
  if (DEMO) return { ...DEMO_ME, updatedAt: new Date().toISOString() }
  return api<StudentRecord>(ME_PATH, {
    headers: { Authorization: 'Bearer ' + token },
    cache: 'no-store',
  })
}

/* ---------- formatting ---------- */
function money(n: number | string | undefined, cur?: string) {
  const v = Number(n) || 0
  try {
    return new Intl.NumberFormat('en', {
      style: 'currency',
      currency: cur || 'BDT',
      maximumFractionDigits: 0,
    }).format(v)
  } catch {
    return (cur || '') + ' ' + v.toLocaleString('en')
  }
}
function dfmt(d?: string) {
  if (!d) return ''
  const x = new Date(d)
  return isNaN(x.getTime())
    ? d
    : x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

const STATUS_LABEL: Record<StageStatus, string> = {
  paid: 'Paid',
  due: 'Due now',
  upcoming: 'Upcoming',
}

/* ---------- component ---------- */
export function StudentLogin() {
  const [data, setData] = useState<StudentRecord | null>(null)
  const [checking, setChecking] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const emailRef = useRef<HTMLInputElement>(null)
  const pwRef = useRef<HTMLInputElement>(null)

  const signOut = useCallback((msg = '') => {
    setToken(null)
    setData(null)
    setPassword('')
    setError(msg)
  }, [])

  const enter = useCallback(
    async (token: string) => {
      try {
        const d = await loadMe(token)
        setData(d)
        window.scrollTo(0, 0)
      } catch (e) {
        signOut(
          e instanceof AuthError
            ? 'Your session has expired. Please sign in again.'
            : 'We couldn’t load your details right now. Please try again in a moment.',
        )
      }
    },
    [signOut],
  )

  // Restore an open session from this tab.
  useEffect(() => {
    const t = getToken()
    if (t) enter(t).finally(() => setChecking(false))
    else setChecking(false)
  }, [enter])

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const em = email.trim()
    if (!/^\S+@\S+\.\S+$/.test(em)) {
      setError('Please enter a valid email address.')
      emailRef.current?.focus()
      return
    }
    if (!password) {
      setError('Please enter your password.')
      pwRef.current?.focus()
      return
    }
    setError('')
    setBusy(true)
    try {
      const t = await login(em, password)
      setToken(t)
      await enter(t)
    } catch (x) {
      setError(
        x instanceof AuthError
          ? 'That email or password isn’t right.'
          : 'We couldn’t reach the server. Please try again.',
      )
    } finally {
      setBusy(false)
    }
  }

  if (checking) {
    return <div className={styles.root} aria-busy="true" />
  }

  return (
    <div className={styles.root}>
      <div className={styles.w}>
        {data ? (
          <Dashboard data={data} onSignOut={() => signOut('')} />
        ) : (
          <section className={styles.lw}>
            <div>
              <span className={styles.mono}>Student portal</span>
              <h1 className={styles.h1}>
                Your journey, <em>at a glance.</em>
              </h1>
              <p className={styles.lead}>
                Sign in to see your program, the total cost and exactly what you need to pay at
                each stage — always up to date with your counselor’s records.
              </p>
            </div>
            <form className={styles.card} onSubmit={onSubmit} noValidate>
              <h2>Sign in</h2>
              <p className={styles.s}>Use the email and password given to you by CGE.</p>
              <label htmlFor="portal-email">Email</label>
              <input
                ref={emailRef}
                id="portal-email"
                type="email"
                autoComplete="username"
                inputMode="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <label htmlFor="portal-password">Password</label>
              <div className={styles.pw}>
                <input
                  ref={pwRef}
                  id="portal-password"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button type="button" aria-pressed={showPw} onClick={() => setShowPw((v) => !v)}>
                  {showPw ? 'Hide' : 'Show'}
                </button>
              </div>
              <p className={styles.err} role="alert">
                {error}
              </p>
              <button
                className={styles.btn}
                type="submit"
                disabled={busy}
                style={{ width: '100%', marginTop: 6 }}
              >
                {busy ? 'Signing in…' : 'Sign in →'}
              </button>
              {DEMO && (
                <div className={styles.demo}>
                  Demo mode — not connected to the CRM yet.
                  <br />
                  Email <b>demo@cge.test</b> · Password <b>demo1234</b>
                </div>
              )}
              <p className={styles.help}>
                Forgot your password or don’t have one? Call <a href={`tel:${PHONE}`}>{PHONE_LABEL}</a>{' '}
                or ask your counselor.
              </p>
            </form>
          </section>
        )}
      </div>
    </div>
  )
}

function Dashboard({ data, onSignOut }: { data: StudentRecord; onSignOut: () => void }) {
  const s = data.student || {}
  const p = data.program || {}
  const cur = data.currency || 'BDT'
  const stages = (data.stages || []).map((x) => ({ ...x, amount: Number(x.amount) || 0 }))

  let tot = 0
  let paid = 0
  let next: (typeof stages)[number] | null = null
  for (const x of stages) {
    tot += x.amount
    if (x.status === 'paid') paid += x.amount
    else if (!next && (x.status === 'due' || x.status === 'upcoming')) next = x
  }
  if (data.totalCost != null && Number(data.totalCost) > 0) tot = Number(data.totalCost)
  const left = Math.max(0, tot - paid)
  const pct = tot ? Math.min(100, Math.round((paid / tot) * 100)) : 0

  // Animate the progress bar in after mount.
  const [barWidth, setBarWidth] = useState(0)
  useEffect(() => {
    const t = setTimeout(() => setBarWidth(pct), 60)
    return () => clearTimeout(t)
  }, [pct])

  const kv = (
    [
      ['University', p.university],
      ['Country', p.country ? p.country + (p.city ? ' · ' + p.city : '') : ''],
      ['Level', p.level],
      ['Intake', p.intake],
      ['Duration', p.durationMonths ? p.durationMonths + ' months' : ''],
      ['Counselor', p.counselor],
    ] as [string, string | undefined][]
  ).filter(([, v]) => v && String(v).trim())

  return (
    <section className={styles.dash} aria-live="polite">
      <div className={styles.top}>
        <div>
          <span className={styles.mono}>{s.id ? 'Student ID · ' + s.id : 'Student portal'}</span>
          <h1 className={styles.h1}>Hello, {(s.name || '').split(' ')[0] || 'student'}.</h1>
        </div>
        <div className={styles.topRight}>
          {data.updatedAt && <span className={styles.mono}>Updated {dfmt(data.updatedAt)}</span>}
          <button className={styles.btn} type="button" onClick={onSignOut}>
            Sign out
          </button>
        </div>
      </div>

      <div className={styles.pc}>
        <div className={styles.card}>
          <span className={styles.mono}>Your program</span>
          <h2 className={styles.pn}>{p.name || 'Your program'}</h2>
          <div className={styles.kv}>
            {kv.map(([k, v]) => (
              <div key={k}>
                <span className={styles.k}>{k}</span>
                <span className={styles.v}>{v}</span>
              </div>
            ))}
          </div>
        </div>
        <div className={`${styles.card} ${styles.stat}`}>
          <div>
            <span className={styles.mono}>Total program cost</span>
            <div className={styles.big}>{money(tot, cur)}</div>
            <div className={styles.sub}>{stages.length} payment stages</div>
          </div>
          <div>
            <div className={styles.bar} aria-hidden="true">
              <i style={{ width: barWidth + '%' }} />
            </div>
            <div className={styles.sub}>{pct}% paid</div>
          </div>
        </div>
      </div>

      <div className={styles.row3}>
        <div className={styles.mini}>
          <span className={styles.mono}>Paid so far</span>
          <div className={styles.n} style={{ color: 'var(--ok)' }}>
            {money(paid, cur)}
          </div>
        </div>
        <div className={styles.mini}>
          <span className={styles.mono}>Still to pay</span>
          <div className={styles.n}>{money(left, cur)}</div>
        </div>
        <div className={styles.mini}>
          <span className={styles.mono}>Next payment</span>
          <div className={styles.n}>{next ? money(next.amount, cur) : 'All paid'}</div>
          <div className={styles.small}>
            {next ? next.name + (next.dueDate ? ' · due ' + dfmt(next.dueDate) : '') : 'Thank you!'}
          </div>
        </div>
      </div>

      <div className={`${styles.card} ${styles.st}`}>
        <h2>Payments by stage</h2>
        <p className={styles.s} style={{ margin: 0 }}>
          What each stage costs and where you are.
        </p>
        <ol className={styles.sl}>
          {stages.map((x, i) => {
            const k: StageStatus = x.status in STATUS_LABEL ? (x.status as StageStatus) : 'upcoming'
            return (
              <li key={i} className={styles[k]}>
                <span className={styles.no}>{i + 1}</span>
                <div>
                  <div className={styles.nm}>{x.name}</div>
                  <div className={styles.dt}>
                    {k === 'paid' && x.paidOn
                      ? 'Paid ' + dfmt(x.paidOn)
                      : x.dueDate
                        ? 'Due ' + dfmt(x.dueDate)
                        : ''}
                  </div>
                </div>
                <div className={styles.am}>
                  {money(x.amount, cur)}
                  <br />
                  <span className={styles.pill}>{STATUS_LABEL[k]}</span>
                </div>
              </li>
            )
          })}
        </ol>
        <p className={styles.note}>
          Amounts and dates are managed by your counselor. Please pay only through CGE’s official
          channels and keep your receipts.
        </p>
      </div>

      <div className={`${styles.card} ${styles.ct}`}>
        <p>Questions about a payment or stage? Talk to your counselor.</p>
        <a className={`${styles.btn} ${styles.o}`} href={`tel:${PHONE}`}>
          Call {PHONE_LABEL}
        </a>
      </div>
    </section>
  )
}
