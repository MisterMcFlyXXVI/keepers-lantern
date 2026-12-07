import type { Map as MLMap, MapMouseEvent, MapStyleImageMissingEvent } from 'maplibre-gl'
import { useEffect, useRef, useState } from 'react'
import { RADAR_ANCHOR } from '../lib/basemaps'
import { bordersOn, bordersStatus, currentSnapshot, loadBorders, polityAt, scrubberHidden, scrubberPulse, SNAPSHOTS, snapshotLabel, type BordersData, type PolityProps } from '../lib/historicBorders'
import { eraOn, eraYear } from '../lib/historicEra'
import { useStore } from '../lib/persisted'

/**
 * Historic Borders & Empires: a parchment wash of the world's polities in the
 * year set by the Historic Era Slider, with antique brass-and-sepia dashed
 * borders and polity names from regional zoom. Hover (desktop) or tap anywhere
 * for a HUD pill naming the territory and the power it belonged to.
 */

const SRC = 'hb-polities'
const LAYER = { fill: 'hb-fill', casing: 'hb-casing', line: 'hb-line', labels: 'hb-labels' } as const
const BRASS = '#C8A252'
const SEPIA = '#8B5A2B'
const IMG = 'hb-'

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

interface Hud {
  x: number
  y: number
  polity: PolityProps
  pinned: boolean
  /** The snapshot the polity was read from: a pill from other borders is not shown. */
  snap: string | number
}

export function HistoricBordersLayer({ map }: { map: MLMap }) {
  const on = useStore(bordersOn)
  const era = useStore(eraOn)
  const year = useStore(eraYear)
  const status = useStore(bordersStatus)
  const snap = currentSnapshot(era, year)
  const snapId = snap.id
  const data = useRef<BordersData | null>(null)
  const snapNow = useRef<string | number>(snapId)
  const [hud, setHud] = useState<Hud | null>(null)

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

  // The snapshot for the slider's year, fetched on demand and swapped in.
  useEffect(() => {
    if (!on) {
      for (const id of Object.values(LAYER)) if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', 'none')
      // A failure stays on record after switching off, so the panel can still say what went wrong.
      if (bordersStatus.get() !== 'offline') bordersStatus.set('idle')
      return
    }
    let disposed = false
    bordersStatus.set('loading')
    const shot = SNAPSHOTS.find((x) => x.id === snapId) ?? SNAPSHOTS[SNAPSHOTS.length - 1]
    loadBorders(shot)
      .then((d) => {
        if (disposed) return
        data.current = d
        snapNow.current = shot.id
        const src = map.getSource(SRC) as { setData?: (d: BordersData) => void } | undefined
        if (src?.setData) src.setData(d)
        else {
          map.addSource(SRC, { type: 'geojson', data: d, tolerance: 0.6 })
          map.addLayer(
            {
              id: LAYER.fill,
              type: 'fill',
              source: SRC,
              paint: { 'fill-color': ['get', 'tint'], 'fill-opacity': 0.14 },
            },
            RADAR_ANCHOR,
          )
          map.addLayer(
            {
              id: LAYER.casing,
              type: 'line',
              source: SRC,
              layout: { 'line-join': 'round' },
              paint: { 'line-color': SEPIA, 'line-opacity': 0.55, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 1.2, 6, 2.2] },
            },
            RADAR_ANCHOR,
          )
          map.addLayer(
            {
              id: LAYER.line,
              type: 'line',
              source: SRC,
              layout: { 'line-join': 'round', 'line-cap': 'butt' },
              paint: {
                'line-color': BRASS,
                'line-opacity': ['interpolate', ['linear'], ['zoom'], 1, 0.6, 6, 0.85],
                'line-width': ['interpolate', ['linear'], ['zoom'], 1, 0.6, 6, 1.1],
                'line-dasharray': [3, 2],
              },
            },
            RADAR_ANCHOR,
          )
          map.addLayer(
            {
              id: LAYER.labels,
              type: 'symbol',
              source: SRC,
              minzoom: 2.5,
              layout: {
                'icon-image': ['concat', IMG, ['get', 'name']],
                'icon-size': ['interpolate', ['linear'], ['zoom'], 2.5, 0.8, 6, 1],
                'icon-allow-overlap': false,
                'icon-padding': 8,
                'symbol-sort-key': ['-', 0, ['length', ['get', 'name']]],
              },
              paint: { 'icon-opacity': 0.92 },
            },
            RADAR_ANCHOR,
          )
        }
        for (const id of Object.values(LAYER)) map.setLayoutProperty(id, 'visibility', 'visible')
        bordersStatus.set('ok')
      })
      .catch(() => {
        if (!disposed) bordersStatus.set('offline')
      })
    return () => {
      disposed = true
    }
    // Keyed by the snapshot, not the year: dragging the slider within one snapshot does nothing.
  }, [map, on, snapId])

  // Hover, and tap anywhere, for the territory under the pointer.
  useEffect(() => {
    if (!on) return
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const show = (e: MapMouseEvent, pinned: boolean) => {
      const d = data.current
      const polity = d && map.getLayer(LAYER.fill) ? polityAt(d, e.lngLat.lng, e.lngLat.lat) : null
      if (!polity) {
        if (!pinned) setHud((h) => (h?.pinned ? h : null))
        else setHud(null)
        return
      }
      const r = map.getContainer().getBoundingClientRect()
      setHud({ x: r.left + e.point.x, y: r.top + e.point.y, polity, pinned, snap: snapNow.current })
    }
    let last = 0
    const move = (e: MapMouseEvent) => {
      // Point-in-polygon over a whole world map: a few times a second is plenty.
      const now = performance.now()
      if (now - last < 80) return
      last = now
      show(e, false)
    }
    const click = (e: MapMouseEvent) => show(e, true)
    const leave = () => setHud((h) => (h?.pinned ? h : null))
    const moveStart = (e: { originalEvent?: Event }) => {
      if (e.originalEvent) setHud((h) => (h?.pinned ? null : h))
    }
    if (fine) map.on('mousemove', move)
    map.on('click', click)
    map.on('movestart', moveStart)
    map.getCanvas().addEventListener('mouseleave', leave)
    return () => {
      if (fine) map.off('mousemove', move)
      map.off('click', click)
      map.off('movestart', moveStart)
      map.getCanvas().removeEventListener('mouseleave', leave)
      setHud(null)
    }
  }, [map, on])

  useEffect(() => {
    if (!hud?.pinned) return
    const t = window.setTimeout(() => setHud(null), 9000)
    return () => window.clearTimeout(t)
  }, [hud])

  if (!on) return null
  const W = 240
  return (
    <>
      <button
        type="button"
        data-borders-badge
        onClick={() => {
          // Bring the year scrubber up (if minimised) and put its slider in hand.
          scrubberHidden.set(false)
          scrubberPulse.set(scrubberPulse.get() + 1)
        }}
        aria-label={`Borders: ${snapshotLabel(snap)}. Change the year`}
        className="kl-glass kl-focus fixed left-1/2 z-[25] flex max-w-[92vw] -translate-x-1/2 flex-col items-center rounded-full px-3.5 py-1 text-ink"
        style={{ top: 'calc(env(safe-area-inset-top, 0px) + 62px)', borderColor: `${BRASS}99` }}
      >
        <span className="max-w-full truncate font-mono text-[0.6rem] uppercase tracking-[0.1em]" aria-live="polite">
          {status === 'offline'
            ? `Borders c. ${snap.id === 'modern' ? 'today' : snap.id} unavailable · offline?`
            : status === 'loading'
              ? `Borders: loading ${snapshotLabel(snap)}…`
              : `Borders: ${snapshotLabel(snap)}`}
        </span>
        <span className="font-serif text-[0.68rem] italic leading-tight text-faint">Tap or drag slider to change year</span>
      </button>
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
          {hud.polity.subjecto && <span className="truncate font-mono text-[0.58rem] text-faint">Part of {hud.polity.subjecto}</span>}
        </div>
      )}
    </>
  )
}

/**
 * The territory a reading stands in, at the top of the Reading Room, while
 * Historic Borders is on: "In 1715 · Viceroyalty of New Spain · part of Spain".
 */
export function HistoricTerritoryBanner({ lat, lon }: { lat: number; lon: number }) {
  const on = useStore(bordersOn)
  const era = useStore(eraOn)
  const year = useStore(eraYear)
  const snapId = currentSnapshot(era, year).id
  const [found, setFound] = useState<{ key: string; polity: PolityProps | null } | null>(null)
  const key = `${snapId}:${lat.toFixed(4)},${lon.toFixed(4)}`

  useEffect(() => {
    if (!on) return
    let live = true
    const shot = SNAPSHOTS.find((x) => x.id === snapId) ?? SNAPSHOTS[SNAPSHOTS.length - 1]
    loadBorders(shot)
      .then((d) => live && setFound({ key, polity: polityAt(d, lon, lat) }))
      .catch(() => live && setFound({ key, polity: null }))
    return () => {
      live = false
    }
  }, [on, snapId, key, lat, lon])

  const polity = found?.key === key ? found.polity : null
  if (!on || !polity) return null
  return (
    <div className="mx-5 mt-3 flex items-baseline gap-2 rounded-xl border px-3 py-2" style={{ borderColor: `${BRASS}66` }} data-territory-banner>
      <span className="kl-eyebrow shrink-0">{snapId === 'modern' ? 'Today' : `In ${snapId}`}</span>
      <span className="min-w-0 truncate font-display text-[0.98rem] font-semibold text-ink">
        {polity.name}
        {polity.subjecto && <span className="font-mono text-[0.6rem] font-normal text-faint"> · part of {polity.subjecto}</span>}
      </span>
    </div>
  )
}
