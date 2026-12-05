import { selectionKey, type Selection } from '../state'
import { persistedStore } from './persisted'

export interface LogEntry {
  key: string
  selection: Selection
  title: string
  subtitle: string
  /** ms since epoch */
  savedAt: number
  note: string
}

export type Logbook = Record<string, LogEntry>

const isLogbook = (v: unknown): v is Logbook =>
  !!v && typeof v === 'object' && !Array.isArray(v) && Object.values(v).every((e) => !!e && typeof (e as LogEntry).key === 'string' && !!(e as LogEntry).selection)

export const logbook = persistedStore<Logbook>('kl.logbook', {}, isLogbook)

/** A stable key for any selection, including bare points and ships. */
export function entryKey(s: Selection): string {
  if (s.kind === 'point') return `point:${s.lat.toFixed(3)},${s.lng.toFixed(3)}`
  return selectionKey(s) ?? `${s.kind}`
}

export function toggleBookmark(s: Selection, title: string, subtitle: string) {
  const key = entryKey(s)
  logbook.set((book) => {
    const next = { ...book }
    if (next[key]) delete next[key]
    else next[key] = { key, selection: s, title, subtitle, savedAt: Date.now(), note: '' }
    return next
  })
}

/** Writing a note keeps the place in the logbook. */
export function setNote(s: Selection, title: string, subtitle: string, note: string) {
  const key = entryKey(s)
  logbook.set((book) => ({
    ...book,
    [key]: { ...(book[key] ?? { key, selection: s, title, subtitle, savedAt: Date.now() }), note },
  }))
}

export function removeEntry(key: string) {
  logbook.set((book) => {
    const next = { ...book }
    delete next[key]
    return next
  })
}
