import { findMaritime } from '../data/places/maritimeLandmarks'
import { selectionKey, type Selection } from '../state'
import { describeSelection } from '../utils/describe'
import { selectionPosition } from '../utils/crossovers'
import { VESSEL_SOURCES, vesselStore, type Vessel } from './vessels'
import { persistedStore } from './persisted'
import { mergeVisited, visited } from './visited'

/**
 * Saved Treasures: the reader's own collection of places, with a title, a
 * category, notes, the camera they were saved with and any old chart that was
 * laid over the globe at the time. Kept in this browser (localStorage) and
 * exportable as a JSON file.
 *
 * This replaces the Keeper's Logbook. Logbook entries are carried over the
 * first time the app runs, and the old storage key is left untouched as a backup.
 */

export type TreasureCategory = 'lighthouse' | 'shipwreck' | 'pirate' | 'voyage' | 'island' | 'landmark' | 'myth' | 'stream' | 'vessel' | 'sky'

export const CATEGORY_LABEL: Record<TreasureCategory, string> = {
  lighthouse: 'Lighthouse',
  shipwreck: 'Shipwreck',
  pirate: 'Pirate Lore',
  voyage: 'Voyage',
  island: 'Island & Cape',
  landmark: 'Landmark & Port',
  myth: 'Myth & Legend',
  stream: 'Livestream',
  vessel: 'Vessel',
  sky: 'Sky & Sea Spot',
}

export const CATEGORIES = Object.keys(CATEGORY_LABEL) as TreasureCategory[]

export interface TreasureCamera {
  lng: number
  lat: number
  zoom: number
  bearing?: number
  pitch?: number
}

export interface Treasure {
  key: string
  selection: Selection
  title: string
  /** The line under the title: what and where. */
  subtitle: string
  category: TreasureCategory
  notes: string
  /** ms since epoch */
  savedAt: number
  /** When the title, notes or category were last changed (ms): Device Sync keeps the newer copy. */
  updatedAt?: number
  camera: TreasureCamera
  /** A historic chart that was laid over the globe when this was saved. */
  chartId?: string | null
  /** For a ship: what it was when saved, so the reading still has it once the ship has gone. */
  vessel?: Vessel
}

export type TreasureChest = Record<string, Treasure>

const STORAGE_KEY = 'kl.treasures'
const LEGACY_KEY = 'kl.logbook'

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

function isSelection(v: unknown): v is Selection {
  if (!v || typeof v !== 'object') return false
  const s = v as Record<string, unknown>
  switch (s.kind) {
    case 'point':
      return isNum(s.lat) && isNum(s.lng)
    case 'ship':
    case 'current':
    case 'nation':
      return typeof s.id === 'string' && isNum(s.lat) && isNum(s.lng)
    case 'waypoint':
      return typeof s.voyageId === 'string' && isNum(s.index)
    case 'campaign':
      return typeof s.id === 'string' && typeof s.phaseId === 'string' && isNum(s.lat) && isNum(s.lng)
    case 'osm':
      return typeof s.id === 'string' && isNum(s.lat) && isNum(s.lng) && !!s.tags && typeof s.tags === 'object'
    case 'lighthouse':
    case 'wreck':
    case 'pirate':
    case 'stream':
    case 'maritime':
      return typeof s.id === 'string'
    default:
      return false
  }
}

function isTreasure(v: unknown): v is Treasure {
  if (!v || typeof v !== 'object') return false
  const t = v as Treasure
  return (
    typeof t.key === 'string' &&
    isSelection(t.selection) &&
    typeof t.title === 'string' &&
    CATEGORIES.includes(t.category) &&
    typeof t.notes === 'string' &&
    isNum(t.savedAt) &&
    !!t.camera &&
    isNum(t.camera.lng) &&
    isNum(t.camera.lat) &&
    isNum(t.camera.zoom) &&
    (t.vessel === undefined || isVessel(t.vessel))
  )
}

function isVessel(v: unknown): v is Vessel {
  if (!v || typeof v !== 'object') return false
  const x = v as Vessel
  return typeof x.id === 'string' && typeof x.name === 'string' && isNum(x.lat) && isNum(x.lon) && isNum(x.time) && VESSEL_SOURCES.includes(x.source)
}

const isChest = (v: unknown): v is TreasureChest =>
  !!v && typeof v === 'object' && !Array.isArray(v) && Object.values(v).every(isTreasure)

/** A stable key for any selection, including bare points and ships. */
export function treasureKey(s: Selection): string {
  if (s.kind === 'point') return `point:${s.lat.toFixed(3)},${s.lng.toFixed(3)}`
  return selectionKey(s) ?? `${s.kind}`
}

export function categoryFor(s: Selection): TreasureCategory {
  switch (s.kind) {
    case 'lighthouse':
      return 'lighthouse'
    case 'wreck':
      return 'shipwreck'
    case 'pirate':
      return 'pirate'
    case 'waypoint':
      return 'voyage'
    case 'stream':
      return 'stream'
    case 'current':
      return 'landmark'
    case 'maritime':
      return findMaritime(s.id)?.myth ? 'myth' : 'landmark'
    case 'ship':
      return 'vessel'
    case 'campaign':
    case 'nation':
      return 'landmark'
    case 'osm':
      return s.layer === 'lighthouse' ? 'lighthouse' : s.layer === 'wreck' ? 'shipwreck' : s.layer === 'landmark' ? 'landmark' : 'island'
    default:
      return 'sky'
  }
}

/* ------------------------------------------------------------ the camera */

export interface ViewSnapshot {
  zoom: number
  bearing?: number
  pitch?: number
  chartId?: string | null
}

let viewGetter: () => ViewSnapshot | null = () => null

/** The app tells the store how to read the current camera and chart. */
export function setViewGetter(fn: () => ViewSnapshot | null) {
  viewGetter = fn
}

function cameraFor(s: Selection, view: ViewSnapshot | null): TreasureCamera {
  const at = selectionPosition(s, vesselStore.get)
  return {
    lng: at?.lon ?? 0,
    lat: at?.lat ?? 0,
    // Close enough in to see the place, however far out the globe was.
    zoom: Math.max(view?.zoom ?? 6, at ? 4 : 1.5),
    bearing: view?.bearing,
    pitch: view?.pitch,
  }
}

/* ------------------------------------------------------------ migration */

function migrateLogbook(): TreasureChest {
  try {
    if (localStorage.getItem(STORAGE_KEY) !== null) return {}
    const raw = localStorage.getItem(LEGACY_KEY)
    if (!raw) return {}
    const old = JSON.parse(raw) as Record<string, { selection?: unknown; title?: string; subtitle?: string; savedAt?: number; note?: string }>
    const out: TreasureChest = {}
    for (const e of Object.values(old ?? {})) {
      if (!e || !isSelection(e.selection)) continue
      const s = e.selection
      const d = describeSelection(s)
      const key = treasureKey(s)
      out[key] = {
        key,
        selection: s,
        title: e.title || d.title,
        subtitle: e.subtitle || d.subtitle,
        category: categoryFor(s),
        notes: typeof e.note === 'string' ? e.note : '',
        savedAt: isNum(e.savedAt) ? e.savedAt : Date.now(),
        camera: cameraFor(s, null),
        chartId: null,
      }
    }
    if (Object.keys(out).length) localStorage.setItem(STORAGE_KEY, JSON.stringify(out))
    return out
  } catch {
    return {}
  }
}

const migrated = typeof localStorage !== 'undefined' ? migrateLogbook() : {}

export const treasures = persistedStore<TreasureChest>(STORAGE_KEY, migrated, isChest)

/**
 * Treasures removed on this device, by key → when (ms). Device Sync carries these
 * so a treasure deleted here is not brought back by another device's older copy.
 */
export type Tombstones = Record<string, number>
export const TOMBSTONES_KEY = 'kl_treasure_tombstones_v1'
const isTombstones = (v: unknown): v is Tombstones =>
  !!v && typeof v === 'object' && !Array.isArray(v) && Object.values(v).every((t) => typeof t === 'number' && Number.isFinite(t))
export const treasureTombstones = persistedStore<Tombstones>(TOMBSTONES_KEY, {}, isTombstones)

/** When a treasure last changed: its edit time, else when it was saved. */
export const changedAt = (t: Treasure) => t.updatedAt ?? t.savedAt

function clearTombstone(key: string) {
  if (!(key in treasureTombstones.get())) return
  treasureTombstones.set((c) => {
    const next = { ...c }
    delete next[key]
    return next
  })
}

// Cameras and ships saved before they had categories of their own were filed as Sky & Sea Spots.
{
  const c = treasures.get()
  const stale = Object.values(c).filter((t) => t.category === 'sky' && (t.selection.kind === 'stream' || t.selection.kind === 'ship'))
  if (stale.length) treasures.set((cur) => ({ ...cur, ...Object.fromEntries(stale.map((t) => [t.key, { ...t, category: categoryFor(t.selection) }])) }))
}

/* ------------------------------------------------------------ changes */

function vesselSnapshot(s: Selection): { vessel?: Vessel } {
  if (s.kind !== 'ship') return {}
  const v = vesselStore.get(s.id)
  return v ? { vessel: { ...v } } : {}
}

export function saveTreasure(s: Selection, patch: Partial<Pick<Treasure, 'title' | 'notes' | 'category'>> = {}): Treasure {
  const key = treasureKey(s)
  const existing = treasures.get()[key]
  const view = viewGetter()
  const d = describeSelection(s)
  const now = Date.now()
  const t: Treasure = existing
    ? { ...existing, ...patch, updatedAt: now }
    : {
        key,
        selection: s,
        title: d.title,
        subtitle: d.subtitle,
        category: categoryFor(s),
        notes: '',
        savedAt: Date.now(),
        camera: cameraFor(s, view),
        chartId: view?.chartId ?? null,
        ...vesselSnapshot(s),
        ...patch,
        updatedAt: now,
      }
  clearTombstone(key)
  treasures.set((c) => ({ ...c, [key]: t }))
  return t
}

export function toggleTreasure(s: Selection) {
  const key = treasureKey(s)
  if (treasures.get()[key]) removeTreasure(key)
  else saveTreasure(s)
}

export function updateTreasure(key: string, patch: Partial<Pick<Treasure, 'title' | 'notes' | 'category'>>) {
  treasures.set((c) => (c[key] ? { ...c, [key]: { ...c[key], ...patch, updatedAt: Date.now() } } : c))
}

export function removeTreasure(key: string) {
  treasureTombstones.set((c) => ({ ...c, [key]: Date.now() }))
  treasures.set((c) => {
    const next = { ...c }
    delete next[key]
    return next
  })
}

/* ------------------------------------------------------------ backup */

/** The backup file; with `includeProgress`, the Atlas Progress log rides along as `visited`. */
export function exportTreasures(includeProgress = false): string {
  const list = Object.values(treasures.get()).sort((a, b) => b.savedAt - a.savedAt)
  return JSON.stringify(
    {
      app: 'keepers-lantern',
      kind: 'saved-treasures',
      version: 1,
      exportedAt: new Date().toISOString(),
      treasures: list,
      ...(includeProgress ? { visited: visited.get() } : {}),
    },
    null,
    2,
  )
}

/**
 * Merges a backup file into the collection. A treasure already here is kept
 * unless the file's copy is newer; nothing is ever deleted by an import.
 */
export function importTreasures(text: string): { added: number; updated: number; skipped: number; explored: number } {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new Error('That file is not a Saved Treasures backup (it is not valid JSON).')
  }
  const list: unknown[] = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as { treasures?: unknown }).treasures)
      ? (parsed as { treasures: unknown[] }).treasures
      : parsed && typeof parsed === 'object'
        ? Object.values(parsed as object) // an old logbook object
        : []
  let added = 0
  let updated = 0
  let skipped = 0
  const incoming: Treasure[] = []
  for (const raw of list) {
    if (isTreasure(raw)) {
      incoming.push({ ...raw, key: treasureKey(raw.selection) })
      continue
    }
    // An old Keeper's Logbook entry.
    const e = raw as { selection?: unknown; title?: string; subtitle?: string; savedAt?: number; note?: string }
    if (e && isSelection(e.selection)) {
      const d = describeSelection(e.selection)
      incoming.push({
        key: treasureKey(e.selection),
        selection: e.selection,
        title: e.title || d.title,
        subtitle: e.subtitle || d.subtitle,
        category: categoryFor(e.selection),
        notes: typeof e.note === 'string' ? e.note : '',
        savedAt: isNum(e.savedAt) ? e.savedAt : Date.now(),
        camera: cameraFor(e.selection, null),
        chartId: null,
      })
    } else skipped++
  }
  const explored = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? mergeVisited((parsed as { visited?: unknown }).visited) : 0
  if (!incoming.length && list.length === 0 && !explored) throw new Error('That file holds no treasures.')
  treasures.set((c) => {
    const next = { ...c }
    for (const t of incoming) {
      const have = next[t.key]
      if (!have) {
        next[t.key] = t
        added++
      } else if (t.savedAt > have.savedAt || (t.notes && t.notes !== have.notes && !have.notes)) {
        next[t.key] = { ...have, ...t }
        updated++
      }
    }
    return next
  })
  return { added, updated, skipped, explored }
}
