export type ID = number | string

export type PermissionDoc = {
  id: ID
  key: string
  label: string
  group?: string | null
  description?: string | null
}

export type RoleDoc = {
  id: ID
  name: string
  slug: string
  description?: string | null
  permissions?: (ID | { id: ID })[] | null
}

export type UserDoc = {
  id: ID
  name?: string | null
  email: string
  roles?: (ID | { id: ID })[] | null
}

export const ids = (v: (ID | { id: ID })[] | null | undefined): ID[] =>
  (v || []).map((x) => (x && typeof x === 'object' ? x.id : x))

/** Groups permissions by their `group`, optionally filtered by a search string. */
export function groupPermissions(perms: PermissionDoc[], q = ''): [string, PermissionDoc[]][] {
  const needle = q.trim().toLowerCase()
  const map = new Map<string, PermissionDoc[]>()
  for (const p of perms) {
    if (
      needle &&
      !`${p.label} ${p.key} ${p.group || ''}`.toLowerCase().includes(needle)
    ) {
      continue
    }
    const g = p.group || 'Other'
    if (!map.has(g)) map.set(g, [])
    map.get(g)!.push(p)
  }
  return [...map.entries()]
}

/** Reads the first error message from a Payload REST error response. */
export async function apiError(res: Response): Promise<string> {
  try {
    const body = await res.json()
    return body?.errors?.[0]?.message || `Request failed (${res.status})`
  } catch {
    return `Request failed (${res.status})`
  }
}
