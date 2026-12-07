import { useSyncExternalStore } from 'react'

/** Every persisted store by its localStorage key, so Device Sync can read and apply them. */
export interface RegisteredStore {
  get: () => unknown
  /** Sets the value if it is valid for this store; false if it is not. */
  apply: (v: unknown) => boolean
  subscribe: (fn: () => void) => () => void
}
export const persistedRegistry = new Map<string, RegisteredStore>()

// --- A save that did not stick -------------------------------------------------------
// When the browser refuses a write (storage full, or blocked in a private window) the app
// keeps working from memory, but the reader is told once, so nothing is lost by surprise.
let storageFailed = false
let storageNoticeDismissed = false
const failureListeners = new Set<() => void>()
const emitFailure = () => {
  for (const l of failureListeners) l()
}

/** Call when a localStorage write throws. Shows the one-off notice. */
export function reportStorageFailure() {
  if (storageFailed) return
  storageFailed = true
  emitFailure()
}

/** Hides the notice for the rest of the visit. */
export function dismissStorageNotice() {
  storageNoticeDismissed = true
  emitFailure()
}

/** True while the "could not save locally" notice should show. */
export function useStorageNotice(): boolean {
  return useSyncExternalStore(
    (fn) => {
      failureListeners.add(fn)
      return () => void failureListeners.delete(fn)
    },
    () => storageFailed && !storageNoticeDismissed,
  )
}

/** localStorage.setItem that reports a refused write instead of throwing. True when it was saved. */
export function safeSetItem(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value)
    return true
  } catch {
    reportStorageFailure()
    return false
  }
}

/** A tiny localStorage-backed store that React components can subscribe to. */
export function persistedStore<T>(key: string, fallback: T, valid: (v: unknown) => v is T) {
  let value: T = fallback
  try {
    const raw = localStorage.getItem(key)
    if (raw !== null) {
      const parsed: unknown = JSON.parse(raw)
      if (valid(parsed)) value = parsed
    }
  } catch {
    // Private mode or corrupt data: start fresh.
  }
  const listeners = new Set<() => void>()
  const store = {
    get: () => value,
    set(next: T | ((v: T) => T)) {
      value = typeof next === 'function' ? (next as (v: T) => T)(value) : next
      // Storage full or blocked: keep the in-memory value, and tell the reader once.
      safeSetItem(key, JSON.stringify(value))
      for (const l of listeners) l()
    },
    subscribe(fn: () => void) {
      listeners.add(fn)
      return () => void listeners.delete(fn)
    },
  }
  persistedRegistry.set(key, {
    get: store.get,
    apply: (v) => {
      if (!valid(v)) return false
      store.set(v)
      return true
    },
    subscribe: store.subscribe,
  })
  // Keep several tabs in step.
  window.addEventListener('storage', (e) => {
    if (e.key !== key || e.newValue === null) return
    try {
      const parsed: unknown = JSON.parse(e.newValue)
      if (valid(parsed)) {
        value = parsed
        for (const l of listeners) l()
      }
    } catch {
      /* ignore */
    }
  })
  return store
}

export function useStore<T>(store: { get: () => T; subscribe: (fn: () => void) => () => void }): T {
  return useSyncExternalStore(store.subscribe, store.get)
}

/** The same shape as a persisted store, kept in memory only (forgotten on reload). */
export function memoryStore<T>(initial: T) {
  let value = initial
  const listeners = new Set<() => void>()
  return {
    get: () => value,
    set(next: T) {
      if (Object.is(next, value)) return
      value = next
      for (const l of listeners) l()
    },
    subscribe(fn: () => void) {
      listeners.add(fn)
      return () => void listeners.delete(fn)
    },
  }
}
