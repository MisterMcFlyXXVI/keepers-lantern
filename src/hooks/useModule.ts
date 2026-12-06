import { useEffect, useState } from 'react'

/**
 * Load a code-split module and re-render with it, as an ordinary state update.
 *
 * Used in place of React.lazy + Suspense for the reading's instrument panels: a
 * Suspense retry runs at a low priority that never expires, so while the globe
 * keeps the app busy (the Trade Winds & Currents animation, for one) the panel
 * could stay on its placeholder for good. A state update is not starved that way.
 */
const loaded = new Map<() => Promise<unknown>, unknown>()

export function useModule<T>(load: () => Promise<T>): T | null {
  const [mod, setMod] = useState<T | null>(() => (loaded.get(load) as T | undefined) ?? null)
  useEffect(() => {
    if (mod) return
    let live = true
    load().then(
      (m) => {
        loaded.set(load, m)
        if (live) setMod(m)
      },
      () => {},
    )
    return () => {
      live = false
    }
  }, [load, mod])
  return mod
}
