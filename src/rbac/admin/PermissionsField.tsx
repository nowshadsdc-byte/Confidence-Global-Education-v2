'use client'

import type { RelationshipFieldClientProps } from 'payload'

import { FieldLabel, useConfig, useField, useFormFields } from '@payloadcms/ui'
import React, { useEffect, useMemo, useState } from 'react'

import { SUPER_ADMIN_ROLE } from '../definitions'
import { groupPermissions, type PermissionDoc } from './shared'
import './rbac.css'

type ID = number | string

/**
 * Checkbox picker for a role's permissions (replaces the default
 * relationship select on Roles → permissions).
 */
export const PermissionsField: React.FC<RelationshipFieldClientProps> = (props) => {
  const { path, readOnly, field } = props
  const { value, setValue } = useField<ID[] | null>({ path })
  const slug = useFormFields(([fields]) => fields.slug?.value as string | undefined)
  const {
    config: { serverURL, routes },
  } = useConfig()

  const [all, setAll] = useState<PermissionDoc[] | null>(null)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')

  useEffect(() => {
    let alive = true
    fetch(`${serverURL}${routes.api}/permissions?pagination=false&depth=0&sort=group`, {
      credentials: 'include',
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { docs: PermissionDoc[] }) => alive && setAll(d.docs))
      .catch(() => alive && setError('Could not load the permission list.'))
    return () => {
      alive = false
    }
  }, [serverURL, routes.api])

  const selected = useMemo(
    () => new Set((value || []).map((v) => (v && typeof v === 'object' ? (v as { id: ID }).id : v))),
    [value],
  )
  const groups = useMemo(() => groupPermissions(all || [], q), [all, q])
  const isSuper = slug === SUPER_ADMIN_ROLE

  const update = (ids: Set<ID>) => setValue([...ids])
  const toggle = (id: ID, on: boolean) => {
    const next = new Set(selected)
    if (on) next.add(id)
    else next.delete(id)
    update(next)
  }
  const toggleMany = (ids: ID[], on: boolean) => {
    const next = new Set(selected)
    ids.forEach((id) => (on ? next.add(id) : next.delete(id)))
    update(next)
  }

  return (
    <div className="field-type rbac" style={{ paddingBottom: 0 }}>
      <FieldLabel label={field?.label || 'Permissions'} path={path} />
      {isSuper && (
        <div className="rbac__note">
          Super Admin always has <b>every</b> permission, including ones added later. The ticks
          below are ignored for this role.
        </div>
      )}
      {error && <p className="rbac__msg rbac__msg--err">{error}</p>}
      {!all && !error && <p className="rbac__muted">Loading permissions…</p>}
      {all && (
        <>
          <div className="rbac__bar">
            <input
              type="search"
              placeholder="Search permissions…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <span className="rbac__muted grow">
              {selected.size} of {all.length} selected
            </span>
            <button
              type="button"
              className="rbac__btn rbac__btn--ghost"
              disabled={readOnly}
              onClick={() => toggleMany(all.map((p) => p.id), true)}
            >
              Select all
            </button>
            <button
              type="button"
              className="rbac__btn rbac__btn--ghost"
              disabled={readOnly}
              onClick={() => update(new Set())}
            >
              Clear
            </button>
          </div>
          <div className="rbac__cards">
            {groups.map(([group, perms]) => {
              const ids = perms.map((p) => p.id)
              const count = ids.filter((id) => selected.has(id)).length
              return (
                <div className="rbac__card" key={group}>
                  <h4>
                    <input
                      type="checkbox"
                      aria-label={`All ${group} permissions`}
                      disabled={readOnly}
                      checked={count === ids.length}
                      ref={(el) => {
                        if (el) el.indeterminate = count > 0 && count < ids.length
                      }}
                      onChange={(e) => toggleMany(ids, e.target.checked)}
                    />
                    {group}
                    <span className="rbac__muted">
                      {count}/{ids.length}
                    </span>
                  </h4>
                  {perms.map((p) => (
                    <label key={String(p.id)} title={p.description || undefined}>
                      <input
                        type="checkbox"
                        disabled={readOnly}
                        checked={selected.has(p.id)}
                        onChange={(e) => toggle(p.id, e.target.checked)}
                      />
                      <span>
                        {p.label}
                        <span className="rbac__key">{p.key}</span>
                      </span>
                    </label>
                  ))}
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
