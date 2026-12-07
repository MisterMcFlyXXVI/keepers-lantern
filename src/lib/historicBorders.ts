import type { Feature, FeatureCollection, MultiPolygon, Polygon, Position } from 'geojson'
import { eraOn, eraYear } from './historicEra'
import { memoryStore, persistedStore } from './persisted'
import { loadWireframe } from './wireframe'
import { fetchWithTimeout } from './net'

/**
 * Historic Borders & Empires: world political maps from the open-source
 * historical-basemaps project (aourednik/historical-basemaps, served by jsDelivr),
 * fetched one snapshot at a time on demand, so nothing is added to the bundle.
 * The year follows the Historic Era Slider; with the slider off, modern borders
 * (Natural Earth, already bundled for the wireframe skin) are drawn instead.
 */

export type SnapshotId = number | 'modern'

export interface Snapshot {
  id: SnapshotId
  /** The year used to find the nearest snapshot to the slider's year. */
  year: number
  /** A short name for the period, shown in the badge. */
  era: string
}

export const SNAPSHOTS: Snapshot[] = [
  { id: 1500, year: 1500, era: 'Age of Discovery' },
  { id: 1530, year: 1530, era: 'Conquest of the Americas' },
  { id: 1600, year: 1600, era: 'Iberian Union' },
  { id: 1650, year: 1650, era: 'Peace of Westphalia' },
  { id: 1700, year: 1700, era: 'Eve of the Spanish Succession' },
  { id: 1715, year: 1715, era: 'Age of Sail & Treaty of Utrecht' },
  { id: 1783, year: 1783, era: 'Treaty of Paris' },
  { id: 1815, year: 1815, era: 'Congress of Vienna' },
  { id: 1880, year: 1880, era: 'High Imperialism' },
  { id: 1900, year: 1900, era: 'Turn of the Century' },
  { id: 1914, year: 1914, era: 'Eve of the Great War' },
  { id: 1920, year: 1920, era: 'After Versailles' },
  { id: 1938, year: 1938, era: 'Eve of the Second World War' },
  { id: 1945, year: 1945, era: 'End of the Second World War' },
  { id: 1960, year: 1960, era: 'Decolonisation' },
  { id: 1994, year: 1994, era: 'After the Cold War' },
  // Natural Earth's borders are of today; 2010 puts the switch from 1994 near the turn of the century.
  { id: 'modern', year: 2010, era: 'Present Day' },
]

const MODERN = SNAPSHOTS[SNAPSHOTS.length - 1]

/** The snapshot nearest the given year (an earlier one on a tie). */
export function nearestSnapshot(year: number): Snapshot {
  let best = SNAPSHOTS[0]
  for (const s of SNAPSHOTS) if (Math.abs(s.year - year) < Math.abs(best.year - year)) best = s
  return best
}

/** The snapshot for the current slider state (modern borders with the slider off). */
export function currentSnapshot(on = eraOn.get(), year = eraYear.get()): Snapshot {
  return on ? nearestSnapshot(year) : MODERN
}

export function snapshotLabel(s: Snapshot): string {
  return s.id === 'modern' ? 'Modern (Natural Earth)' : `c. ${s.id} (${s.era})`
}

export const bordersOn = persistedStore<boolean>('kl.borders.on', false, (v): v is boolean => typeof v === 'boolean')

/** The floating Historic Year Scrubber is minimised. Remembered; switching the borders on shows it again. */
export const scrubberHidden = persistedStore<boolean>('kl.borders.scrubberHidden', false, (v): v is boolean => typeof v === 'boolean')
/** Bumped to draw the eye to the floating scrubber (the borders badge does this). */
export const scrubberPulse = memoryStore<number>(0)

export type BordersStatus = 'idle' | 'loading' | 'ok' | 'offline'
export const bordersStatus = memoryStore<BordersStatus>('idle')

export interface PolityProps {
  name: string
  /** The sovereign power, when the territory belongs to one (a colony or viceroyalty). */
  subjecto: string | null
  tint: string
}

export type BordersData = FeatureCollection<Polygon | MultiPolygon, PolityProps>

const URL_FOR = (year: number) => `https://cdn.jsdelivr.net/gh/aourednik/historical-basemaps@master/geojson/world_${year}.geojson`

// Muted atlas washes. The great maritime empires keep fixed colours so they read
// the same from one century to the next; every other polity takes one from the
// palette by a hash of its name.
const EMPIRE_TINTS: [RegExp, string][] = [
  [/spain|spanish|castile|new spain|new granada|peru|la plata/i, '#C9A25B'],
  [/brit|england|english|united kingdom|great britain/i, '#C4625A'],
  [/dutch|netherlands|holland/i, '#D98C4A'],
  [/ottoman/i, '#6E9B6A'],
  [/portug|brazil/i, '#5E8C7E'],
  [/qing|manchu/i, '#C7A23B'],
  [/russia|muscovy/i, '#7F8FB0'],
  [/france|french/i, '#6C7FC0'],
]
const PALETTE = ['#B89A6A', '#9A8A6E', '#A3896B', '#8E9A78', '#A08A9C', '#8C9AA6', '#B0946E', '#9B8466', '#A6A07A', '#8F8A9E']

function hash(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

export function tintFor(name: string): string {
  for (const [re, c] of EMPIRE_TINTS) if (re.test(name)) return c
  return PALETTE[hash(name) % PALETTE.length]
}

function str(v: unknown): string | null {
  return typeof v === 'string' && v.trim() ? v.trim() : null
}

function normalise(features: Feature[], nameKey: string, subjectKey: string | null): BordersData {
  const out: Feature<Polygon | MultiPolygon, PolityProps>[] = []
  for (const f of features) {
    const g = f.geometry
    if (!g || (g.type !== 'Polygon' && g.type !== 'MultiPolygon')) continue
    const p = (f.properties ?? {}) as Record<string, unknown>
    const name = str(p[nameKey])
    if (!name) continue
    const subjecto = subjectKey ? str(p[subjectKey]) : null
    const owner = subjecto && subjecto !== name ? subjecto : null
    out.push({ type: 'Feature', geometry: g, properties: { name, subjecto: owner, tint: tintFor(owner ?? name) } })
  }
  return { type: 'FeatureCollection', features: out }
}

const cache = new Map<SnapshotId, Promise<BordersData>>()

/** Fetch (once per session) the borders for a snapshot. A failed fetch is not cached. */
export function loadBorders(s: Snapshot): Promise<BordersData> {
  const hit = cache.get(s.id)
  if (hit) return hit
  const p: Promise<BordersData> =
    s.id === 'modern'
      ? loadWireframe().then((w) => normalise(w.land.features as Feature[], 'name', null))
      : fetchWithTimeout(URL_FOR(s.id), { timeout: 30_000 })
          .then((r) => {
            if (!r.ok) throw new Error(`HTTP ${r.status}`)
            return r.json() as Promise<FeatureCollection>
          })
          .then((fc) => normalise(fc.features, 'NAME', 'SUBJECTO'))
  p.catch(() => cache.delete(s.id))
  cache.set(s.id, p)
  return p
}

/** The borders already loaded for a snapshot, if any (no fetch). */
export async function loadedBorders(s: Snapshot): Promise<BordersData | null> {
  const hit = cache.get(s.id)
  return hit ? hit.catch(() => null) : null
}

function inRing(lon: number, lat: number, ring: Position[]): boolean {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]
    const [xj, yj] = ring[j]
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

function inPolygon(lon: number, lat: number, rings: Position[][]): boolean {
  if (!rings.length || !inRing(lon, lat, rings[0])) return false
  for (let i = 1; i < rings.length; i++) if (inRing(lon, lat, rings[i])) return false
  return true
}

/** The polity whose territory holds the point, in the given borders. */
export function polityAt(data: BordersData, lon: number, lat: number): PolityProps | null {
  for (const f of data.features) {
    const g = f.geometry
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates
    if (polys.some((rings) => inPolygon(lon, lat, rings))) return f.properties
  }
  return null
}
