'use client'

import { useConfig } from '@payloadcms/ui'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import React, { useCallback, useEffect, useMemo, useState } from 'react'

import { SUPER_ADMIN_ROLE } from '../definitions'
import {
  apiError,
  groupPermissions,
  ids,
  type ID,
  type PermissionDoc,
  type RoleDoc,
  type UserDoc,
} from './shared'
import './rbac.css'

type Can = {
  readRoles: boolean
  createRoles: boolean
  editRoles: boolean
  assignRoles: boolean
  isSuperAdmin: boolean
}

type Msg = { type: 'ok' | 'err'; text: string } | null

export function RolePermissionClient({
  can,
  initialTab,
  adminRoute,
}: {
  can: Can
  initialTab: string
  adminRoute: string
}) {
  const {
    config: { serverURL, routes },
  } = useConfig()
  const api = `${serverURL}${routes.api}`
  const router = useRouter()
  const pathname = usePathname()
  const search = useSearchParams()

  const tabs = [
    can.readRoles && { id: 'roles', label: 'Roles & Permissions' },
    can.assignRoles && { id: 'users', label: 'Assign Roles to Users' },
    can.readRoles && { id: 'permissions', label: 'Permission List' },
  ].filter(Boolean) as { id: string; label: string }[]
  const requested = search.get('tab') || initialTab
  const tab = tabs.some((t) => t.id === requested) ? requested : tabs[0]?.id

  const [roles, setRoles] = useState<RoleDoc[]>([])
  const [perms, setPerms] = useState<PermissionDoc[]>([])
  const [users, setUsers] = useState<UserDoc[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const get = useCallback(
    async <T,>(path: string): Promise<T[]> => {
      const res = await fetch(`${api}${path}`, { credentials: 'include' })
      if (!res.ok) throw new Error(await apiError(res))
      return (await res.json()).docs as T[]
    },
    [api],
  )

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const [r, p, u] = await Promise.all([
        get<RoleDoc>('/roles?pagination=false&depth=0&sort=createdAt&joins=false'),
        get<PermissionDoc>('/permissions?pagination=false&depth=0&sort=group&joins=false'),
        can.assignRoles
          ? get<UserDoc>('/users?pagination=false&depth=0&sort=name')
          : Promise.resolve([] as UserDoc[]),
      ])
      setRoles(r)
      setPerms(p)
      setUsers(u)
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : 'Could not load data.')
    } finally {
      setLoading(false)
    }
  }, [get, can.assignRoles])

  useEffect(() => {
    load()
  }, [load])

  const go = (id: string) => router.replace(`${pathname}?tab=${id}`, { scroll: false })

  return (
    <div className="rbac">
      <h1>Role Permission</h1>
      <p className="rbac__lead">
        Create roles, choose their permissions with checkboxes, and give users one or more roles.
        Changes apply on the user’s next request — no code changes needed.
      </p>

      <div className="rbac__tabs" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            className="rbac__tab"
            aria-selected={tab === t.id}
            onClick={() => go(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading && <p className="rbac__muted">Loading…</p>}
      {loadError && <p className="rbac__msg rbac__msg--err">{loadError}</p>}

      {!loading && !loadError && tab === 'roles' && (
        <RolesMatrix
          api={api}
          adminRoute={adminRoute}
          roles={roles}
          perms={perms}
          can={can}
          onSaved={load}
        />
      )}
      {!loading && !loadError && tab === 'users' && (
        <UsersRoles api={api} adminRoute={adminRoute} roles={roles} users={users} can={can} onSaved={load} />
      )}
      {!loading && !loadError && tab === 'permissions' && (
        <PermissionList adminRoute={adminRoute} perms={perms} roles={roles} />
      )}
    </div>
  )
}

/* ------------------------- Roles × permissions ------------------------- */

function RolesMatrix({
  api,
  adminRoute,
  roles,
  perms,
  can,
  onSaved,
}: {
  api: string
  adminRoute: string
  roles: RoleDoc[]
  perms: PermissionDoc[]
  can: Can
  onSaved: () => Promise<void>
}) {
  const initial = useMemo(
    () => Object.fromEntries(roles.map((r) => [String(r.id), new Set(ids(r.permissions))])),
    [roles],
  )
  const [draft, setDraft] = useState<Record<string, Set<ID>>>(initial)
  const [q, setQ] = useState('')
  const [msg, setMsg] = useState<Msg>(null)
  const [busy, setBusy] = useState(false)
  const [newName, setNewName] = useState('')

  useEffect(() => setDraft(initial), [initial])

  const groups = useMemo(() => groupPermissions(perms, q), [perms, q])
  const editable = (r: RoleDoc) => can.editRoles && r.slug !== SUPER_ADMIN_ROLE

  const sameSet = (a: Set<ID>, b: Set<ID>) => a.size === b.size && [...a].every((x) => b.has(x))
  const dirtyRoles = roles.filter((r) => !sameSet(draft[String(r.id)] || new Set(), initial[String(r.id)]!))

  const set = (roleId: ID, permIds: ID[], on: boolean) =>
    setDraft((d) => {
      const next = new Set(d[String(roleId)])
      permIds.forEach((id) => (on ? next.add(id) : next.delete(id)))
      return { ...d, [String(roleId)]: next }
    })

  const save = async () => {
    setBusy(true)
    setMsg(null)
    try {
      for (const r of dirtyRoles) {
        const res = await fetch(`${api}/roles/${r.id}`, {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ permissions: [...draft[String(r.id)]!] }),
        })
        if (!res.ok) throw new Error(`${r.name}: ${await apiError(res)}`)
      }
      setMsg({ type: 'ok', text: `Saved ${dirtyRoles.length} role(s).` })
      await onSaved()
    } catch (e) {
      setMsg({ type: 'err', text: e instanceof Error ? e.message : 'Save failed.' })
    } finally {
      setBusy(false)
    }
  }

  const createRole = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    setBusy(true)
    setMsg(null)
    try {
      const res = await fetch(`${api}/roles`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName.trim(), permissions: [] }),
      })
      if (!res.ok) throw new Error(await apiError(res))
      setNewName('')
      setMsg({ type: 'ok', text: 'Role created. Tick its permissions below and save.' })
      await onSaved()
    } catch (err) {
      setMsg({ type: 'err', text: err instanceof Error ? err.message : 'Could not create role.' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="rbac__bar">
        {can.createRoles && (
          <form onSubmit={createRole} style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              placeholder="New role name, e.g. Counselor"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <button className="rbac__btn rbac__btn--ghost" type="submit" disabled={busy || !newName.trim()}>
              + Create role
            </button>
          </form>
        )}
        <input type="search" placeholder="Search permissions…" value={q} onChange={(e) => setQ(e.target.value)} />
        <span className="grow" />
        {msg && <span className={`rbac__msg rbac__msg--${msg.type}`}>{msg.text}</span>}
        {can.editRoles && (
          <>
            <button
              type="button"
              className="rbac__btn rbac__btn--ghost"
              disabled={busy || !dirtyRoles.length}
              onClick={() => setDraft(initial)}
            >
              Reset
            </button>
            <button type="button" className="rbac__btn" disabled={busy || !dirtyRoles.length} onClick={save}>
              {busy ? 'Saving…' : `Save changes${dirtyRoles.length ? ` (${dirtyRoles.length})` : ''}`}
            </button>
          </>
        )}
      </div>

      {!can.editRoles && (
        <div className="rbac__note">You can view roles but not change their permissions.</div>
      )}

      <div className="rbac__scroll">
        <table>
          <thead>
            <tr>
              <th className="rbac__sticky">Permission</th>
              {roles.map((r) => (
                <th
                  key={String(r.id)}
                  className={`c ${dirtyRoles.includes(r) ? 'rbac__dirty' : ''}`}
                  title={r.description || undefined}
                >
                  <Link href={`${adminRoute}/collections/roles/${r.id}`}>{r.name}</Link>
                  <div className="rbac__muted">
                    {r.slug === SUPER_ADMIN_ROLE ? 'all' : draft[String(r.id)]?.size || 0} permissions
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {groups.map(([group, list]) => {
              const groupIds = list.map((p) => p.id)
              return (
                <React.Fragment key={group}>
                  <tr className="rbac__group">
                    <td className="rbac__sticky">{group}</td>
                    {roles.map((r) => {
                      const s = draft[String(r.id)] || new Set<ID>()
                      const n = groupIds.filter((id) => s.has(id)).length
                      const isSuper = r.slug === SUPER_ADMIN_ROLE
                      return (
                        <td key={String(r.id)} className="c">
                          <input
                            type="checkbox"
                            aria-label={`${r.name}: all ${group}`}
                            disabled={!editable(r)}
                            checked={isSuper || n === groupIds.length}
                            ref={(el) => {
                              if (el) el.indeterminate = !isSuper && n > 0 && n < groupIds.length
                            }}
                            onChange={(e) => set(r.id, groupIds, e.target.checked)}
                          />
                        </td>
                      )
                    })}
                  </tr>
                  {list.map((p) => (
                    <tr key={String(p.id)}>
                      <td className="rbac__sticky" title={p.description || undefined}>
                        {p.label}
                        <div className="rbac__key">{p.key}</div>
                      </td>
                      {roles.map((r) => {
                        const isSuper = r.slug === SUPER_ADMIN_ROLE
                        return (
                          <td key={String(r.id)} className="c">
                            <input
                              type="checkbox"
                              aria-label={`${r.name}: ${p.label}`}
                              disabled={!editable(r)}
                              checked={isSuper || Boolean(draft[String(r.id)]?.has(p.id))}
                              onChange={(e) => set(r.id, [p.id], e.target.checked)}
                            />
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </React.Fragment>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="rbac__muted" style={{ marginTop: 8 }}>
        Super Admin always has every permission. Click a role name to rename it, edit its
        description, see its users or delete it.
      </p>
    </>
  )
}

/* ----------------------------- Users ↔ roles ----------------------------- */

function UsersRoles({
  api,
  adminRoute,
  roles,
  users,
  can,
  onSaved,
}: {
  api: string
  adminRoute: string
  roles: RoleDoc[]
  users: UserDoc[]
  can: Can
  onSaved: () => Promise<void>
}) {
  const initial = useMemo(
    () => Object.fromEntries(users.map((u) => [String(u.id), new Set(ids(u.roles))])),
    [users],
  )
  const [draft, setDraft] = useState<Record<string, Set<ID>>>(initial)
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const [msgs, setMsgs] = useState<Record<string, Msg>>({})

  useEffect(() => setDraft(initial), [initial])

  const needle = q.trim().toLowerCase()
  const shown = users.filter(
    (u) => !needle || `${u.name || ''} ${u.email}`.toLowerCase().includes(needle),
  )
  const dirty = (u: UserDoc) => {
    const a = draft[String(u.id)] || new Set()
    const b = initial[String(u.id)]!
    return a.size !== b.size || [...a].some((x) => !b.has(x))
  }

  const toggle = (userId: ID, roleId: ID, on: boolean) =>
    setDraft((d) => {
      const next = new Set(d[String(userId)])
      if (on) next.add(roleId)
      else next.delete(roleId)
      return { ...d, [String(userId)]: next }
    })

  const save = async (u: UserDoc) => {
    const key = String(u.id)
    setBusy(key)
    setMsgs((m) => ({ ...m, [key]: null }))
    try {
      const res = await fetch(`${api}/users/${u.id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roles: [...draft[key]!] }),
      })
      if (!res.ok) throw new Error(await apiError(res))
      setMsgs((m) => ({ ...m, [key]: { type: 'ok', text: 'Saved' } }))
      await onSaved()
    } catch (e) {
      setMsgs((m) => ({ ...m, [key]: { type: 'err', text: e instanceof Error ? e.message : 'Failed' } }))
    } finally {
      setBusy(null)
    }
  }

  return (
    <>
      <div className="rbac__bar">
        <input type="search" placeholder="Search users…" value={q} onChange={(e) => setQ(e.target.value)} />
        <span className="grow" />
        <Link className="rbac__btn rbac__btn--ghost" href={`${adminRoute}/collections/users/create`}>
          + New user
        </Link>
      </div>
      <div className="rbac__scroll">
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>Roles</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {shown.map((u) => {
              const key = String(u.id)
              const m = msgs[key]
              const isDirty = dirty(u)
              return (
                <tr key={key} className={isDirty ? 'rbac__dirty' : undefined}>
                  <td>
                    <Link href={`${adminRoute}/collections/users/${u.id}`}>{u.name || u.email}</Link>
                    {u.name && <div className="rbac__muted">{u.email}</div>}
                  </td>
                  <td>
                    <div className="rbac__chips">
                      {roles.map((r) => (
                        <label key={String(r.id)} title={r.description || undefined}>
                          <input
                            type="checkbox"
                            disabled={r.slug === SUPER_ADMIN_ROLE && !can.isSuperAdmin}
                            checked={Boolean(draft[key]?.has(r.id))}
                            onChange={(e) => toggle(u.id, r.id, e.target.checked)}
                          />
                          {r.name}
                        </label>
                      ))}
                    </div>
                  </td>
                  <td style={{ whiteSpace: 'nowrap', textAlign: 'right' }}>
                    {m && <span className={`rbac__msg rbac__msg--${m.type}`}>{m.text} </span>}
                    <button
                      type="button"
                      className="rbac__btn"
                      disabled={!isDirty || busy === key}
                      onClick={() => save(u)}
                    >
                      {busy === key ? 'Saving…' : 'Save'}
                    </button>
                  </td>
                </tr>
              )
            })}
            {!shown.length && (
              <tr>
                <td colSpan={3} className="rbac__muted">
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {!can.isSuperAdmin && (
        <p className="rbac__muted" style={{ marginTop: 8 }}>
          Only a Super Admin can give or remove the Super Admin role.
        </p>
      )}
    </>
  )
}

/* ---------------------------- Permission list ---------------------------- */

function PermissionList({
  adminRoute,
  perms,
  roles,
}: {
  adminRoute: string
  perms: PermissionDoc[]
  roles: RoleDoc[]
}) {
  const [q, setQ] = useState('')
  const groups = useMemo(() => groupPermissions(perms, q), [perms, q])
  const rolesOf = (id: ID) =>
    roles.filter((r) => r.slug === SUPER_ADMIN_ROLE || ids(r.permissions).includes(id)).map((r) => r.name)

  return (
    <>
      <div className="rbac__bar">
        <input type="search" placeholder="Search permissions…" value={q} onChange={(e) => setQ(e.target.value)} />
        <span className="rbac__muted grow">{perms.length} permissions</span>
        <Link className="rbac__btn rbac__btn--ghost" href={`${adminRoute}/collections/permissions`}>
          Open permission collection
        </Link>
      </div>
      <p className="rbac__muted">
        Permissions are created automatically for every collection and setting. A new collection
        gets its permissions on the next server start.
      </p>
      <div className="rbac__scroll">
        <table>
          <thead>
            <tr>
              <th>Permission</th>
              <th>Key</th>
              <th>Roles</th>
            </tr>
          </thead>
          <tbody>
            {groups.map(([group, list]) => (
              <React.Fragment key={group}>
                <tr className="rbac__group">
                  <td colSpan={3}>{group}</td>
                </tr>
                {list.map((p) => (
                  <tr key={String(p.id)}>
                    <td>
                      {p.label}
                      {p.description && <div className="rbac__muted">{p.description}</div>}
                    </td>
                    <td className="rbac__key">{p.key}</td>
                    <td className="rbac__muted">{rolesOf(p.id).join(', ')}</td>
                  </tr>
                ))}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
