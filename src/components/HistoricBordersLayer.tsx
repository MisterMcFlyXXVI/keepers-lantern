import type { ExpressionSpecification, FilterSpecification, Map as MLMap, MapMouseEvent, MapStyleImageMissingEvent } from 'maplibre-gl'
import { useEffect, useRef, useState } from 'react'
import { RADAR_ANCHOR } from '../lib/basemaps'
import {
  bordersHighlight,
  bordersOn,
  bordersPlaying,
  bordersShown,
  bordersStatus,
  CHAIN_IDS,
  currentSnapshot,
  isOfflineFailure,
  empiresOpen,
  loadAtlas,
  loadBorders,
  onLand,
  polityAt,
  scrubberHidden,
  scrubberPulse,
  setBordersYear,
  SNAPSHOTS,
  snapshotLabel,
  sovereignty,
  stepYear,
  type AtlasData,
  type PolityProps,
  type Snapshot,
  type SnapshotId,
} from '../lib/historicBorders'
import { eraOn, eraYear } from '../lib/historicEra'
import { useStore } from '../lib/persisted'
import { colonialHistoryAt, findColony, SOVEREIGN_NAME, type ColonialShape } from '../data/earth/colonialNorthAmerica'
import { nationTint } from '../data/earth/indigenousNations'
import { nationsAt } from '../utils/indigenousNations'
import type { Selection } from '../state'
import { loadWireframe } from '../lib/wireframe'

/**
 * Historic Borders & Empires: an interactive historical atlas on the globe.
 * - A faint parchment wash over all land, so unmapped frontier country reads as
 *   territory rather than a hole in the map.
 * - Each polity's wash, clipped to the coast; older frontiers softened.
 * - Established borders in crisp antique brass, fluid frontiers (homelands,
 *   approximate spheres) dotted and feathered.
 * - Eras cross-fade into each other, by hand or with Play History.
 * - Empires in View: tap a power to light up all its territories.
 * Hover (desktop) names the territory under the pointer; a tap opens the
 * reading, whose dossier traces how the land changed hands.
 */

const BRASS = '#C8A252'
const SEPIA = '#8B5A2B'
const IMG = 'hb-'
const WASH = 'hb-wash'
const FADE_MS = 900
const SLOTS = ['a', 'b'] as const
type Slot = (typeof SLOTS)[number]

const ids = (s: Slot) => ({
  fills: `hb-${s}`,
  lines: `hb-${s}-lines`,
  fill: `hb-${s}-fill`,
  glow: `hb-${s}-glow`,
  outline: `hb-${s}-outline`,
  casing: `hb-${s}-casing`,
  fixed: `hb-${s}-fixed`,
  fluid: `hb-${s}-fluid`,
  labels: `hb-${s}-labels`,
})
const LAYERS = (s: Slot) => {
  const i = ids(s)
  return [i.fill, i.glow, i.outline, i.casing, i.fixed, i.fluid, i.labels]
}

/** One polity name drawn as a small image (the style carries no glyph fonts). */
function labelImage(text: string) {
  const ratio = 2
  const font = `italic 600 ${11 * ratio}px Georgia, 'Times New Roman', serif`
  const c = document.createElement('canvas')
  const g = c.getContext('2d')!
  g.font = font
  const w = Math.ceil(g.measureText(text).width) + 10 * ratio
  const h = 18 * ratio
  c.width = w
  c.height = h
  g.font = font
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.lineJoin = 'round'
  g.lineWidth = 3 * ratio
  g.strokeStyle = 'rgba(8, 14, 24, 0.75)'
  g.strokeText(text, w / 2, h / 2)
  g.fillStyle = '#EAD7A4'
  g.fillText(text, w / 2, h / 2)
  return { image: g.getImageData(0, 0, w, h), ratio }
}

function addSlot(map: MLMap, s: Slot, d: AtlasData) {
  const i = ids(s)
  map.addSource(i.fills, { type: 'geojson', data: d.fills, tolerance: 0.45 })
  map.addSource(i.lines, { type: 'geojson', data: d.lines, tolerance: 0.45 })
  const add = (layer: object) => map.addLayer(layer as never, RADAR_ANCHOR)
  add({ id: i.fill, type: 'fill', source: i.fills, paint: { 'fill-color': ['get', 'tint'], 'fill-opacity': 0 } })
  // The highlighted power's territories, ringed in glowing brass.
  add({
    id: i.glow,
    type: 'line',
    source: i.fills,
    filter: ['==', ['get', 'owner'], ''],
    layout: { 'line-join': 'round' },
    paint: { 'line-color': BRASS, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 3, 6, 6], 'line-blur': 3, 'line-opacity': 0 },
  })
  // Only when the worker could not trace the frontiers: the old dashed outline of every fill.
  add({
    id: i.outline,
    type: 'line',
    source: i.fills,
    layout: { 'line-join': 'round' },
    paint: { 'line-color': BRASS, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 0.6, 6, 1.1], 'line-dasharray': [3, 2], 'line-opacity': 0 },
  })
  // Established borders: a sepia casing under a crisp brass line.
  add({
    id: i.casing,
    type: 'line',
    source: i.lines,
    filter: ['==', ['get', 'kind'], 'fixed'],
    layout: { 'line-join': 'round' },
    paint: { 'line-color': SEPIA, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 1.4, 6, 2.6], 'line-opacity': 0 },
  })
  add({
    id: i.fixed,
    type: 'line',
    source: i.lines,
    filter: ['==', ['get', 'kind'], 'fixed'],
    layout: { 'line-join': 'round', 'line-cap': 'round' },
    paint: { 'line-color': BRASS, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 0.7, 6, 1.3], 'line-opacity': 0 },
  })
  // Fluid frontiers: soft, feathered dots.
  add({
    id: i.fluid,
    type: 'line',
    source: i.lines,
    filter: ['==', ['get', 'kind'], 'fluid'],
    layout: { 'line-join': 'round', 'line-cap': 'round' },
    paint: {
      'line-color': BRASS,
      'line-width': ['interpolate', ['linear'], ['zoom'], 1, 1, 6, 1.8],
      'line-blur': ['interpolate', ['linear'], ['zoom'], 1, 0.6, 6, 1.2],
      'line-dasharray': [0.1, 2.4],
      'line-opacity': 0,
    },
  })
  add({
    id: i.labels,
    type: 'symbol',
    source: i.fills,
    minzoom: 2.5,
    layout: {
      'icon-image': ['concat', IMG, ['get', 'name']],
      'icon-size': ['interpolate', ['linear'], ['zoom'], 2.5, 0.8, 6, 1],
      'icon-allow-overlap': false,
      'icon-padding': 8,
      'symbol-sort-key': ['-', 0, ['coalesce', ['get', 'area'], 0]],
    },
    paint: { 'icon-opacity': 0 },
  })
}

/** Paints a slot at fade `f` (0–1), with or without a highlighted power. */
function paintSlot(map: MLMap, s: Slot, f: number, hl: string | null, traced: boolean) {
  const i = ids(s)
  if (!map.getLayer(i.fill)) return
  const mine: ExpressionSpecification = ['==', ['get', 'owner'], hl ?? '']
  map.setPaintProperty(i.fill, 'fill-color', hl ? ['case', mine, BRASS, ['get', 'tint']] : ['get', 'tint'])
  map.setPaintProperty(i.fill, 'fill-opacity', hl ? ['case', mine, 0.34 * f, 0.05 * f] : ['case', ['get', 'fluid'], 0.1 * f, 0.15 * f])
  map.setFilter(i.glow, ['==', ['get', 'owner'], hl ?? ''] as FilterSpecification)
  map.setPaintProperty(i.glow, 'line-opacity', hl ? 0.8 * f : 0)
  const dim = hl ? 0.5 : 1
  map.setPaintProperty(i.outline, 'line-opacity', traced ? 0 : 0.75 * f * dim)
  map.setPaintProperty(i.casing, 'line-opacity', 0.5 * f * dim)
  map.setPaintProperty(i.fixed, 'line-opacity', 0.9 * f * dim)
  map.setPaintProperty(i.fluid, 'line-opacity', 0.75 * f * dim)
  map.setPaintProperty(i.labels, 'icon-opacity', 0.92 * f)
}

type Slots = Record<Slot, { data: AtlasData | null; snap: SnapshotId | null; f: number }>

function repaintAll(map: MLMap, slots: Slots) {
  const hl = bordersHighlight.get()
  for (const s of SLOTS) {
    const slot = slots[s]
    if (slot.data) paintSlot(map, s, slot.f, hl, slot.data.lines.features.length > 0)
  }
}

/** The largest powers drawn in the viewport, by the area of their territories. */
function empiresInView(map: MLMap, slots: Slots, active: Slot): Empire[] {
  const layer = ids(active).fill
  if (!slots[active].data || !map.getLayer(layer)) return []
  const seen = new Set<string>()
  const totals = new Map<string, { area: number; tint: string }>()
  for (const f of map.queryRenderedFeatures({ layers: [layer] })) {
    const p = f.properties as Partial<PolityProps>
    if (!p.owner || !p.name || seen.has(p.name)) continue
    seen.add(p.name)
    const t = totals.get(p.owner) ?? { area: 0, tint: String(p.tint ?? BRASS) }
    t.area += Number(p.area) || 0
    totals.set(p.owner, t)
  }
  return [...totals.entries()]
    .sort((a, b) => b[1].area - a[1].area)
    .slice(0, 6)
    .map(([owner, t]) => ({ owner, tint: t.tint }))
}

interface Hud {
  x: number
  y: number
  polity: PolityProps
  snap: SnapshotId
}

interface Empire {
  owner: string
  tint: string
}

export function HistoricBordersLayer({ map }: { map: MLMap }) {
  const on = useStore(bordersOn)
  const era = useStore(eraOn)
  const year = useStore(eraYear)
  const status = useStore(bordersStatus)
  const playing = useStore(bordersPlaying)
  const shown = useStore(bordersShown)
  const highlight = useStore(bordersHighlight)
  const legendOpen = useStore(empiresOpen)
  const snap = currentSnapshot(era, year)
  const snapId = snap.id
  const [hud, setHud] = useState<Hud | null>(null)
  const [empires, setEmpires] = useState<Empire[]>([])

  // What each slot holds and how far it is faded in.
  const slots = useRef<Slots>({
    a: { data: null, snap: null, f: 0 },
    b: { data: null, snap: null, f: 0 },
  })
  const active = useRef<Slot>('a')
  const tween = useRef(0)

  // Labels are drawn on demand, the first time a polity name is placed.
  useEffect(() => {
    const missing = (e: MapStyleImageMissingEvent) => {
      if (!e.id.startsWith(IMG) || map.hasImage(e.id)) return
      const { image, ratio } = labelImage(e.id.slice(IMG.length))
      map.addImage(e.id, image, { pixelRatio: ratio })
    }
    map.on('styleimagemissing', missing)
    return () => {
      map.off('styleimagemissing', missing)
    }
  }, [map])

  // The uncharted-frontier wash: every coast of today's land, a whisper of parchment.
  useEffect(() => {
    if (!on) {
      if (map.getLayer(WASH)) map.setLayoutProperty(WASH, 'visibility', 'none')
      return
    }
    if (map.getLayer(WASH)) {
      map.setLayoutProperty(WASH, 'visibility', 'visible')
      return
    }
    let live = true
    void loadWireframe().then((w) => {
      if (!live || map.getLayer(WASH)) return
      if (!map.getSource(WASH)) map.addSource(WASH, { type: 'geojson', data: w.land, tolerance: 0.6 })
      // Beneath the polities: added before any slot exists, or slipped under slot a's fill.
      const below = map.getLayer(ids('a').fill) ? ids('a').fill : RADAR_ANCHOR
      map.addLayer({ id: WASH, type: 'fill', source: WASH, paint: { 'fill-color': BRASS, 'fill-opacity': 0.05 } }, below)
    })
    return () => {
      live = false
    }
  }, [map, on])

  // The snapshot for the slider's year, shaped on demand and cross-faded in.
  useEffect(() => {
    if (!on) {
      for (const s of SLOTS) for (const id of LAYERS(s)) if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', 'none')
      bordersShown.set(null)
      bordersPlaying.set(false)
      // A failure stays on record after switching off, so the panel can still say what went wrong.
      const was = bordersStatus.get()
      if (was !== 'offline' && was !== 'unavailable') bordersStatus.set('idle')
      return
    }
    for (const s of SLOTS) for (const id of LAYERS(s)) if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', 'visible')
    let disposed = false
    const shot = SNAPSHOTS.find((x) => x.id === snapId) ?? SNAPSHOTS[SNAPSHOTS.length - 1]
    // Already on the globe (the borders were switched off and on again).
    if (slots.current[active.current].snap === shot.id && slots.current[active.current].data) {
      bordersStatus.set('ok')
      bordersShown.set(shot.id)
      return
    }
    bordersStatus.set('loading')
    loadAtlas(shot)
      .then((d) => {
        if (disposed) return
        const from = active.current
        const fresh = slots.current[from].data ? (from === 'a' ? 'b' : 'a') : from
        const i = ids(fresh)
        const src = map.getSource(i.fills) as { setData?: (d: unknown) => void } | undefined
        if (src?.setData) {
          src.setData(d.fills)
          ;(map.getSource(i.lines) as unknown as { setData: (d: unknown) => void }).setData(d.lines)
        } else addSlot(map, fresh, d)
        for (const id of LAYERS(fresh)) map.setLayoutProperty(id, 'visibility', 'visible')
        slots.current[fresh] = { data: d, snap: shot.id, f: 0 }
        active.current = fresh
        bordersStatus.set('ok')

        // Cross-fade: the new map in, the old one out.
        cancelAnimationFrame(tween.current)
        const start = performance.now()
        const outSlot = fresh === from ? null : from
        const outF = outSlot ? slots.current[outSlot].f : 0
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / FADE_MS)
          const e = t * t * (3 - 2 * t)
          slots.current[fresh].f = e
          if (outSlot) slots.current[outSlot].f = outF * (1 - e)
          repaintAll(map, slots.current)
          if (t < 1) tween.current = requestAnimationFrame(step)
          else {
            bordersShown.set(shot.id)
            setEmpires(empiresInView(map, slots.current, active.current))
          }
        }
        tween.current = requestAnimationFrame(step)
      })
      .catch((e: unknown) => {
        // Only a real network failure is "offline"; a map the server does not have is "unavailable".
        if (!disposed) bordersStatus.set(isOfflineFailure(e) ? 'offline' : 'unavailable')
      })
    return () => {
      disposed = true
    }
    // Keyed by the snapshot, not the year: dragging the slider within one snapshot does nothing.
  }, [map, on, snapId])

  // The highlight repaints both slots.
  useEffect(() => {
    if (on) repaintAll(map, slots.current)
  }, [map, highlight, on])

  // Empires in View follows the camera.
  useEffect(() => {
    if (!on) return
    const moved = () => setEmpires(empiresInView(map, slots.current, active.current))
    map.on('moveend', moved)
    return () => {
      map.off('moveend', moved)
    }
  }, [map, on])

  // Play History: one era every 2.5 s, once the one before has faded in. The next one is fetched ahead.
  useEffect(() => {
    if (!playing || !on) return
    if (shown !== snapId && status !== 'offline' && status !== 'unavailable') return
    const idx = SNAPSHOTS.findIndex((s) => s.id === snapId)
    const next: Snapshot | undefined = SNAPSHOTS[idx + 1]
    if (!next) {
      bordersPlaying.set(false)
      return
    }
    void loadAtlas(next).catch(() => {})
    const t = window.setTimeout(() => setBordersYear(stepYear(next), true), 2500)
    return () => window.clearTimeout(t)
  }, [playing, on, shown, snapId, status])

  // Hover (mouse only) names the territory under the pointer. A tap opens the reading and its dossier.
  useEffect(() => {
    if (!on || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    let last = 0
    const move = (e: MapMouseEvent) => {
      // Point-in-polygon over a whole world map: a few times a second is plenty.
      const now = performance.now()
      if (now - last < 80) return
      last = now
      const slot = slots.current[active.current]
      const polity = slot.data && slot.snap !== null ? polityAt(slot.data.fills, e.lngLat.lng, e.lngLat.lat) : null
      if (!polity || slot.snap === null) return setHud(null)
      const r = map.getContainer().getBoundingClientRect()
      setHud({ x: r.left + e.point.x, y: r.top + e.point.y, polity, snap: slot.snap })
    }
    const leave = () => setHud(null)
    map.on('mousemove', move)
    map.on('movestart', leave)
    map.getCanvas().addEventListener('mouseleave', leave)
    return () => {
      map.off('mousemove', move)
      map.off('movestart', leave)
      map.getCanvas().removeEventListener('mouseleave', leave)
      setHud(null)
    }
  }, [map, on])

  if (!on) return null
  const W = 240
  return (
    <>
      <div
        className="fixed left-1/2 z-[25] flex max-w-[92vw] -translate-x-1/2 flex-col items-center gap-1"
        style={{ top: 'calc(env(safe-area-inset-top, 0px) + 62px)' }}
      >
        <button
          type="button"
          data-borders-badge
          onClick={() => {
            // Bring the year scrubber up (if minimised) and put its slider in hand.
            scrubberHidden.set(false)
            scrubberPulse.set(scrubberPulse.get() + 1)
          }}
          aria-label={`Borders: ${snapshotLabel(snap)}. Change the year`}
          className="kl-glass kl-focus flex max-w-full flex-col items-center rounded-full px-3.5 py-1 text-ink"
          style={{ borderColor: `${BRASS}99` }}
        >
          <span className="max-w-full truncate font-mono text-[0.6rem] uppercase tracking-[0.1em]" aria-live="polite">
            {status === 'offline'
              ? `Borders c. ${snap.id === 'modern' ? 'today' : snap.id} · offline`
              : status === 'unavailable'
                ? `Borders c. ${snap.id === 'modern' ? 'today' : snap.id} · map unavailable`
              : status === 'loading'
                ? `Borders: drawing ${snapshotLabel(snap)}…`
                : `Borders: ${snapshotLabel(snap)}`}
          </span>
          <span className="font-serif text-[0.68rem] italic leading-tight text-faint">
            {playing ? 'Playing through history…' : 'Tap or drag slider to change year'}
          </span>
        </button>
        <EmpiresInView empires={empires} open={legendOpen} highlight={highlight} />
      </div>
      {hud && hud.snap === snapId && (
        <div
          role="status"
          aria-label="Historic territory"
          data-borders-hud
          className="kl-glass pointer-events-none fixed z-30 flex flex-col gap-0.5 rounded-xl px-3 py-2"
          style={{
            left: Math.max(8, Math.min(window.innerWidth - W - 8, hud.x + 14)),
            // Below the pointer, so it does not cover a Time Zones pill above it.
            top: Math.min(window.innerHeight - 72, hud.y + 18),
            width: W,
          }}
        >
          <span className="kl-eyebrow truncate">{snap.id === 'modern' ? 'Today' : `In ${snap.id}`}</span>
          <span className="truncate font-display text-[1rem] font-semibold leading-tight text-ink">{hud.polity.name}</span>
          <span className="truncate font-mono text-[0.58rem] text-faint">{sovereignty(hud.polity)}</span>
        </div>
      )}
    </>
  )
}

/** The "Empires in View" legend: the largest powers on screen. A tap lights one up everywhere on the globe. */
function EmpiresInView({ empires, open, highlight }: { empires: Empire[]; open: boolean; highlight: string | null }) {
  const lit = highlight && !empires.some((e) => e.owner === highlight) ? [{ owner: highlight, tint: BRASS }, ...empires] : empires
  if (!lit.length) return null
  return (
    <div className="flex max-w-full items-center gap-1" data-empires-in-view>
      <button
        type="button"
        onClick={() => empiresOpen.set(!open)}
        aria-expanded={open}
        className="kl-glass kl-focus min-h-[44px] shrink-0 rounded-full px-3 font-mono text-[0.58rem] uppercase tracking-[0.1em] text-ink"
        style={{ borderColor: `${BRASS}66` }}
      >
        {highlight && !open ? `◉ ${highlight}` : 'Empires in view'} {open ? '◂' : '▸'}
      </button>
      {open && (
        <div role="group" aria-label="Empires in view: tap one to highlight its territories" className="flex min-w-0 gap-1 overflow-x-auto [scrollbar-width:none]">
          {lit.map((e) => {
            const on = e.owner === highlight
            return (
              <button
                key={e.owner}
                type="button"
                aria-pressed={on}
                onClick={() => bordersHighlight.set(on ? null : e.owner)}
                className={`kl-glass kl-focus flex min-h-[44px] max-w-[11rem] shrink-0 items-center gap-1.5 rounded-full px-2.5 font-serif text-[0.72rem] ${on ? 'text-ink' : 'text-muted hover:text-ink'}`}
                style={{ borderColor: on ? BRASS : `${BRASS}44`, boxShadow: on ? `0 0 10px ${BRASS}88` : undefined }}
              >
                <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: on ? BRASS : e.tint }} />
                <span className="truncate">{e.owner}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

type ChainCell = { state: 'loading' } | { state: 'error' } | { state: 'ok'; polity: PolityProps | null }

/**
 * The Polity & Sovereignty dossier at the top of the Reading Room while
 * Historic Borders is on: who held this spot in the year on the globe, and
 * "How This Land Changed Hands" across the benchmark eras. Tapping an era moves
 * the globe's borders to it.
 */
export function HistoricTerritoryBanner({ lat, lon, expanded = false, onSelect }: { lat: number; lon: number; expanded?: boolean; onSelect?: (s: Selection) => void }) {
  const on = useStore(bordersOn)
  const era = useStore(eraOn)
  const year = useStore(eraYear)
  const snap = currentSnapshot(era, year)
  const snapId = snap.id
  const key = `${lat.toFixed(4)},${lon.toFixed(4)}`
  const [open, setOpen] = useState(expanded)
  const [land, setLand] = useState<{ key: string; v: boolean | null } | null>(null)
  const [here, setHere] = useState<{ key: string; polity: PolityProps | null } | null>(null)
  const [chain, setChain] = useState<{ key: string; cells: Partial<Record<string, ChainCell>> }>({ key: '', cells: {} })

  useEffect(() => {
    if (!on) return
    let live = true
    void onLand(lon, lat).then((v) => live && setLand({ key, v }))
    return () => {
      live = false
    }
  }, [on, key, lat, lon])
  const sea = land?.key === key && land.v === false

  // The polity here now, from the shaped (coast-clipped) map.
  useEffect(() => {
    if (!on) return
    let live = true
    const shot = SNAPSHOTS.find((x) => x.id === snapId) ?? SNAPSHOTS[SNAPSHOTS.length - 1]
    const hk = `${snapId}:${key}`
    loadAtlas(shot)
      .then((d) => live && setHere({ key: hk, polity: polityAt(d.fills, lon, lat) }))
      .catch(() => live && setHere({ key: hk, polity: null }))
    return () => {
      live = false
    }
  }, [on, snapId, key, lat, lon])

  // The chain of title, era by era (one fetch at a time), only while the dossier is open.
  useEffect(() => {
    if (!on || !open || sea) return
    let live = true
    void (async () => {
      for (const id of CHAIN_IDS) {
        const shot = SNAPSHOTS.find((x) => x.id === id)
        if (!shot || !live) continue
        setChain((c) => (c.key === key && c.cells[String(id)]?.state === 'ok' ? c : { key, cells: { ...(c.key === key ? c.cells : {}), [String(id)]: { state: 'loading' } } }))
        const cell: ChainCell = await loadBorders(shot)
          .then((d) => ({ state: 'ok' as const, polity: polityAt(d, lon, lat) }))
          .catch(() => ({ state: 'error' as const }))
        if (!live) return
        setChain((c) => ({ key, cells: { ...(c.key === key ? c.cells : {}), [String(id)]: cell } }))
      }
    })()
    return () => {
      live = false
    }
  }, [on, open, sea, key, lat, lon])

  if (!on) return null
  const polity = here?.key === `${snapId}:${key}` ? here.polity : null
  const cells = chain.key === key ? chain.cells : {}
  const rows: { shot: Snapshot; cell: ChainCell | undefined; p: PolityProps | null; changed: boolean }[] = []
  let prevOwner: string | null | undefined
  for (const id of CHAIN_IDS) {
    const shot = SNAPSHOTS.find((x) => x.id === id)!
    const cell = cells[String(id)]
    const p = cell?.state === 'ok' ? cell.polity : null
    const owner = cell?.state === 'ok' ? (p?.owner ?? null) : undefined
    const changed = owner !== undefined && prevOwner !== undefined && owner !== prevOwner
    if (owner !== undefined) prevOwner = owner
    rows.push({ shot, cell, p, changed })
  }
  const changes = rows.filter((r) => r.changed).length
  const loaded = rows.filter((r) => r.cell?.state === 'ok').length

  return (
    <details
      className="mx-5 mt-3 rounded-xl border px-3 py-2"
      style={{ borderColor: `${BRASS}66` }}
      open={open}
      onToggle={(e) => setOpen(e.currentTarget.open)}
      data-territory-banner
    >
      <summary className="kl-focus flex min-h-[44px] cursor-pointer list-none flex-col justify-center gap-0.5">
        <span className="kl-eyebrow">
          Polity &amp; Sovereignty · {snapId === 'modern' ? 'Today' : `In ${snapId}`} · {snap.era} {open ? '▾' : '▸'}
        </span>
        {sea ? (
          <span className="font-display text-[0.98rem] font-semibold text-ink">Open water · no land title here</span>
        ) : polity ? (
          <span className="min-w-0 font-display text-[0.98rem] font-semibold text-ink">
            {polity.name}
            <span className="font-mono text-[0.6rem] font-normal text-faint"> · {sovereignty(polity)}</span>
          </span>
        ) : (
          <span className="font-serif text-[0.86rem] italic text-muted">Uncharted on this map: no polity recorded here</span>
        )}
      </summary>
      {open && !sea && (
        <div className="mt-2 border-t pt-2" style={{ borderColor: `${BRASS}33` }} data-chain-of-title>
          <p className="kl-eyebrow mb-1">How this land changed hands</p>
          <p className="mb-1.5 font-serif text-[0.8rem] italic text-muted">
            {loaded < rows.length ? `Tracing the eras… (${loaded} of ${rows.length})` : changes ? `Changed hands ${changes} time${changes === 1 ? '' : 's'} since 1500.` : 'Held by one power across every era.'} Tap an era to
            show it on the globe.
          </p>
          <ol className="relative ml-1.5 border-l" style={{ borderColor: `${BRASS}55` }}>
            {rows.map(({ shot, cell, p, changed }) => {
              const current = shot.id === snapId
              return (
                <li key={String(shot.id)} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[5px] top-1/2 h-2 w-2 -translate-y-1/2 rounded-full border"
                    style={{ borderColor: BRASS, background: changed || current ? BRASS : 'var(--kl-bg, #0b1320)' }}
                  />
                  <button
                    type="button"
                    onClick={() => setBordersYear(stepYear(shot))}
                    aria-current={current ? 'true' : undefined}
                    className={`kl-focus flex min-h-[44px] w-full items-center gap-2 rounded-lg pl-3 pr-1 text-left ${current ? 'bg-accent-soft' : 'hover:bg-accent-soft'}`}
                  >
                    <span className="w-11 shrink-0 font-mono text-[0.66rem] tabular-nums" style={{ color: BRASS }}>
                      {shot.id === 'modern' ? 'Today' : shot.id}
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate font-display text-[0.88rem] font-semibold leading-tight text-ink">
                        {!cell || cell.state === 'loading' ? '…' : cell.state === 'error' ? 'Map unavailable' : p ? p.name : 'Uncharted'}
                      </span>
                      <span className="truncate font-mono text-[0.56rem] text-faint">
                        {shot.era}
                        {p ? ` · ${sovereignty(p)}` : ''}
                        {changed ? ' · changed hands' : ''}
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
          <ColonialCharters lat={lat} lon={lon} />
          <HomelandsBeneath lat={lat} lon={lon} onSelect={onSelect} />
        </div>
      )}
    </details>
  )
}

/**
 * The colonial territories that held this spot between 1715 and 1783
 * (data/earth/colonialNorthAmerica): charter, sovereign era by era, and the treaties
 * that moved it from one power to another.
 */
function ColonialCharters({ lat, lon }: { lat: number; lon: number }) {
  const lng = ((((lon + 180) % 360) + 360) % 360) - 180
  const hits = colonialHistoryAt(lat, lng)
  if (!hits.length) return null
  const byColony = new Map<string, ColonialShape[]>()
  for (const h of hits) byColony.set(h.colony, [...(byColony.get(h.colony) ?? []), h])
  return (
    <div className="mt-3 border-t pt-2" style={{ borderColor: `${BRASS}33` }} data-colonial-charters>
      <p className="kl-eyebrow mb-1">Colonial charters &amp; treaties</p>
      <ul className="flex flex-col gap-2.5">
        {[...byColony.entries()].map(([id, shapes]) => {
          const c = findColony(id)
          if (!c) return null
          const last = shapes[shapes.length - 1]
          return (
            <li key={id} className="flex flex-col gap-0.5">
              <span className="font-display text-[0.92rem] font-semibold leading-tight text-ink">{last.name}</span>
              <span className="font-mono text-[0.58rem] text-faint">{shapes.map((s) => `${s.era}: ${SOVEREIGN_NAME[s.sovereign]}`).join(' · ')}</span>
              <span className="font-serif text-[0.82rem] italic leading-snug text-muted">Charter: {c.charter}</span>
              {c.transitions.length > 0 && (
                <ul className="mt-0.5 flex flex-col gap-0.5">
                  {c.transitions.map((t) => (
                    <li key={t.year + t.text} className="flex gap-2 font-serif text-[0.8rem] leading-snug text-ink">
                      <span className="w-[4.5rem] shrink-0 font-mono text-[0.62rem] tabular-nums" style={{ color: BRASS }}>
                        {t.year}
                      </span>
                      <span>{t.text}</span>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          )
        })}
      </ul>
      <p className="mt-1 font-mono text-[0.56rem] text-faint">Colonial outlines are generalised to the scale of a province.</p>
    </div>
  )
}

/** The Indigenous nations whose homeland lies beneath the colonial and imperial titles. */
function HomelandsBeneath({ lat, lon, onSelect }: { lat: number; lon: number; onSelect?: (s: Selection) => void }) {
  const nations = nationsAt(lat, lon)
  if (!nations.length) return null
  return (
    <div className="mt-3 border-t pt-2" style={{ borderColor: `${BRASS}33` }} data-homelands-beneath>
      <p className="kl-eyebrow mb-1">Indigenous homelands beneath</p>
      <div className="flex flex-wrap gap-1.5">
        {nations.map((n) =>
          onSelect ? (
            <button
              key={n.id}
              type="button"
              onClick={() => onSelect({ kind: 'nation', id: n.id, lng: n.center[0], lat: n.center[1] })}
              className="kl-focus inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3 font-serif text-[0.84rem] text-ink hover:bg-accent-soft"
              style={{ borderColor: `${nationTint(n)}aa` }}
            >
              <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: nationTint(n) }} />
              {n.name}
            </button>
          ) : (
            <span key={n.id} className="inline-flex min-h-[32px] items-center rounded-full border px-3 font-serif text-[0.84rem] text-ink" style={{ borderColor: `${nationTint(n)}aa` }}>
              {n.name}
            </span>
          ),
        )}
      </div>
    </div>
  )
}
