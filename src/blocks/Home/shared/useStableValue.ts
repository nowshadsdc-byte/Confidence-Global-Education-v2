'use client'

import { useRef } from 'react'

/**
 * Returns the previous value while the new one has the same content. Live preview refreshes
 * the page on every autosave and sends fresh objects, so without this the globes and maps
 * would be rebuilt (and reset) on every keystroke.
 */
export function useStableValue<T>(value: T): T {
  const ref = useRef<{ json: string; value: T } | null>(null)
  const json = JSON.stringify(value)
  if (!ref.current || ref.current.json !== json) ref.current = { json, value }
  return ref.current.value
}
