import type { Feature, FeatureCollection, LineString, MultiPolygon, Polygon, Position } from 'geojson'
import { ERA_MAX, eraOn, eraYear } from './historicEra'
import { memoryStore, persistedStore } from './persisted'
import { loadWireframe } from './wireframe'
import { fetchWithTimeout } from './net'
import type { ProcessRequest, WorkerAsk, WorkerRequest, WorkerResult } from './bordersWorker'

/**
 * Historic Borders & Empires: world political maps from the open-source
 * historical-basemaps project (aourednik/historical-basemaps, served by jsDelivr),
 * fetched one snapshot at a time on demand, so nothing is added to the bundle.
 * The year follows the Historic Era Slider; with the slider off, modern borders
 * (Natural Earth, already bundled for the wireframe skin) are drawn instead.
 *
 * Each snapshot is then shaped in a worker (lib/bordersWorker): fills clipped to
 * the coast, older frontiers softened, and frontier lines traced once per edge.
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
  { id: 1715, year: 1715, era: 'Treaty of Utrecht' },
  { id: 1763, year: 1763, era: 'Treaty of Paris' },
  { id: 1783, year: 1783, era: 'American Independence' },
  { id: 1815, year: 1815, era: 'Congress of Vienna' },
  { id: 1860, year: 1860, era: 'Age of Steam & Empire' },
  { id: 1880, year: 1880, era: 'Scramble for Africa' },
  { id: 1900, year: 1900, era: 'Turn of the Century' },
  { id: 1914, year: 1914, era: 'Eve of the Great War' },
  { id: 1920, year: 1920, era: 'Interwar' },
  { id: 1938, year: 1938, era: 'Eve of the Second World War' },
  { id: 1945, year: 1945, era: 'After the Second World War' },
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
  /** The power the territory answers to: its sovereign, or itself. Drives the colour and the highlight. */
  owner: string
  /** Approximate borders (a homeland or sphere, not a surveyed line): drawn as a soft dotted frontier. */
  fluid: boolean
  tint: string
  /** Rough area, for ranking the empires in view (set once the snapshot is shaped). */
  area?: number
}

export type BordersData = FeatureCollection<Polygon | MultiPolygon, PolityProps>
export type FrontierData = FeatureCollection<LineString, { kind: 'fixed' | 'fluid' }>

/** A snapshot as drawn: fills clipped to the coast, and its frontier lines. */
export interface AtlasData {
  fills: BordersData
  lines: FrontierData
}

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

// Names of homelands and peoples whose borders the source can only sketch.
const FLUID_NAME = /tribe|tribal|peoples?\b|confedera|hunter|gatherer|nomad|indians?\b|aborigin|clans?\b|chiefdom|khoisan|\bsan\b/i

function normalise(features: Feature[], nameKey: string, subjectKey: string | null, precisionKey: string | null = null): BordersData {
  const out: Feature<Polygon | MultiPolygon, PolityProps>[] = []
  for (const f of features) {
    const g = f.geometry
    if (!g || (g.type !== 'Polygon' && g.type !== 'MultiPolygon')) continue
    const p = (f.properties ?? {}) as Record<string, unknown>
    const name = str(p[nameKey])
    if (!name) continue
    const subjecto = subjectKey ? str(p[subjectKey]) : null
    const owner = subjecto && subjecto !== name ? subjecto : null
    // historical-basemaps rates each border 1 (approximate), 2 (moderately precise) or 3 (set by treaty or law).
    const precision = precisionKey ? Number(p[precisionKey]) : NaN
    const fluid = !owner && (precision === 1 || FLUID_NAME.test(name))
    out.push({ type: 'Feature', geometry: g, properties: { name, subjecto: owner, owner: owner ?? name, fluid, tint: tintFor(owner ?? name) } })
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
          .then((fc) => normalise(fc.features, 'NAME', 'SUBJECTO', 'BORDERPRECISION'))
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

// --- Shaped snapshots (worker) ------------------------------------------------------------


let worker: Worker | null = null
let nextId = 1
const pending = new Map<number, (r: WorkerResult) => void>()

function ask(req: WorkerAsk): Promise<WorkerResult> {
  if (!worker) {
    worker = new Worker(new URL('./bordersWorker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = (e: MessageEvent<WorkerResult>) => {
      const done = pending.get(e.data.id)
      pending.delete(e.data.id)
      done?.(e.data)
    }
    const w = worker
    void loadWireframe().then((d) => w.postMessage({ type: 'land', id: 0, features: d.land.features } as WorkerRequest))
    worker.onerror = () => {
      for (const done of pending.values()) done({ type: 'error', id: 0, message: 'worker failed' })
      pending.clear()
      worker?.terminate()
      worker = null
    }
  }
  const id = nextId++
  return new Promise((resolve) => {
    // A worker that never answers (its land did not load) is given up on, and the raw map drawn.
    const timer = window.setTimeout(() => {
      pending.delete(id)
      resolve({ type: 'error', id, message: 'timed out' })
    }, 90_000)
    pending.set(id, (r) => {
      window.clearTimeout(timer)
      resolve(r)
    })
    worker!.postMessage({ ...req, id } as WorkerRequest)
  })
}

/** Snapshots before 1850 had their frontiers sketched; they are softened. Surveyed modern borders stay exact. */
export const isSmoothed = (s: Snapshot) => s.id !== 'modern' && s.year < 1850

const shaped = new Map<SnapshotId, Promise<AtlasData>>()

/**
 * A snapshot ready to draw. If the worker cannot shape it, the raw borders are
 * drawn instead (with every frontier traced from the fills, as before).
 */
export function loadAtlas(s: Snapshot): Promise<AtlasData> {
  const hit = shaped.get(s.id)
  if (hit) return hit
  const p = loadBorders(s).then(async (raw): Promise<AtlasData> => {
    const r = await ask({ type: 'process', features: raw.features as unknown as ProcessRequest['features'], smooth: isSmoothed(s), clip: s.id !== 'modern' }).catch(() => null)
    if (r?.type === 'process') return { fills: { type: 'FeatureCollection', features: r.fills } as unknown as BordersData, lines: r.lines }
    return { fills: raw, lines: { type: 'FeatureCollection', features: [] } }
  })
  p.catch(() => shaped.delete(s.id))
  shaped.set(s.id, p)
  return p
}

/**
 * Any set of territory outlines softened and clipped to the Natural Earth
 * coastline in the borders worker (used by the wartime zones of control).
 * Resolves to null if the worker cannot shape them, so the caller draws them raw.
 */
export async function clipToCoast<P extends Record<string, unknown>>(
  features: Feature<Polygon | MultiPolygon, P>[],
  smooth = true,
): Promise<Feature<MultiPolygon, P>[] | null> {
  const r = await ask({ type: 'process', features: features as unknown as ProcessRequest['features'], smooth, clip: true, lines: false }).catch(() => null)
  return r?.type === 'process' ? (r.fills as unknown as Feature<MultiPolygon, P>[]) : null
}

/** Whether a point is on land (Natural Earth 1:50m). Unknown (null) if the worker cannot answer. */
export async function onLand(lon: number, lat: number): Promise<boolean | null> {
  const r = await ask({ type: 'onLand', lon, lat }).catch(() => null)
  return r?.type === 'onLand' ? r.onLand : null
}

// --- Year control, Play History and the empire highlight --------------------------------

/** The border snapshots as era steps (the modern borders stand for today). */
export const STEPS = SNAPSHOTS.map((s) => (s.id === 'modern' ? ERA_MAX : s.year))

/** The year a snapshot is reached at on the Era Slider. */
export const stepYear = (s: Snapshot) => (s.id === 'modern' ? ERA_MAX : s.year)

/** Play History is running. */
export const bordersPlaying = memoryStore<boolean>(false)

/** Sets the borders' year (and turns the Era Slider on). A hand on the controls stops Play History. */
export function setBordersYear(y: number, fromPlay = false) {
  if (!fromPlay) bordersPlaying.set(false)
  eraYear.set(Math.round(y))
  eraOn.set(true)
}

/** Starts or pauses Play History. Starting at today's borders starts over from 1500. */
export function togglePlayHistory() {
  if (bordersPlaying.get()) return bordersPlaying.set(false)
  const snap = currentSnapshot()
  if (snap.id === 'modern') setBordersYear(STEPS[0], true)
  else eraOn.set(true)
  bordersPlaying.set(true)
}

/** The snapshot drawn on the globe right now (after its fade-in), or null. */
export const bordersShown = memoryStore<SnapshotId | null>(null)

/** The power picked in Empires in View: its territories glow, others dim. */
export const bordersHighlight = memoryStore<string | null>(null)

/** The Empires in View legend is open. */
export const empiresOpen = persistedStore<boolean>('kl.borders.empiresOpen', false, (v): v is boolean => typeof v === 'boolean')

/** The eras the "How This Land Changed Hands" dossier traces. */
export const CHAIN_IDS: SnapshotId[] = [1500, 1600, 1715, 1763, 1783, 1815, 1914, 1945, 'modern']

/** A polity's standing, in a few words. */
export function sovereignty(p: PolityProps): string {
  if (p.subjecto) return `Held by ${p.subjecto}`
  return p.fluid ? 'Homeland · approximate frontier' : 'Sovereign power'
}
