import { Marker, type Map as MLMap } from 'maplibre-gl'
import { useEffect, useRef } from 'react'
import { LIGHTHOUSES, lightState } from '../data/lights/lighthouses'
import { LIVESTREAMS } from '../data/places/livestreams'
import { isWonder } from '../data/places/wonders'
import { MARITIME_CATEGORY_LABEL, MARITIME_LANDMARKS, type MaritimeCategory, type MythTradition } from '../data/places/maritimeLandmarks'
import { MYTHIC_VOYAGES, voyagesThrough } from '../data/places/maritimeMyths'
import { mythFilter } from '../lib/mythFilter'
import { useStore } from '../lib/persisted'
import { eraOn, eraYear, firstYear, inEra } from '../lib/historicEra'
import { PIRATE_SITES, pirateChapter } from '../data/pirates/pirates'
import type { PirateChapter } from '../data/types'
import { SHIPWRECKS } from '../data/wrecks/shipwrecks'
import { VOYAGES } from '../data/voyages/voyages'
import { isWaypoint, legAzimuth, routeLine, smoothLine, unwrap } from '../lib/curves'
import { RIVER_COLOR } from '../data/places/riverSystems'
import { attachLabel, lighthousePin, maritimePin, pirateSitePin, streamPin, waypointPin, wreckPin } from '../lib/markerElements'
import { CATEGORY_LAYER, inPirateEra, pirateSiteInEra, selectionKey, type AtlasLayerState, type PirateEra, type Selection } from '../state'
import { addAtlasLayer } from '../lib/basemaps'
import { clusterBubble, groupByScreen, setBubbleCount, type ClusterInput } from '../lib/pinClusters'
import { SAIL_SOURCE, VoyageSailer, nearestVertex } from '../lib/voyageSail'

interface Props {
  map: MLMap
  layers: AtlasLayerState
  pirateMode: boolean
  pirateEra: PirateEra
  selection: Selection | null
  onSelect: (s: Selection) => void
}

interface PinEntry {
  marker: Marker
  lngLat: [number, number]
  el: HTMLElement
  group: 'lighthouse' | 'wreck' | 'pirate' | 'waypoint' | 'stream' | 'maritime'
  category?: MaritimeCategory
  /** Myths: the tradition, for the tradition pills. */
  tradition?: MythTradition
  voyageId?: string
  isPirate?: boolean
  /** Years covered, for the Pirate Era filter. */
  years?: [number, number]
  chapter?: PirateChapter
  /** The year it begins, for the Historic Era Slider (undefined: always shown). */
  year?: number
  /** Label text, for the collision estimate. */
  name: string
  sub?: string
}

const ATLAS_ROUTE_SOURCE = 'atlas-routes'
/** Cable routes, drift lines and courses drawn with the curated pins. */
const ROUTE_COLOR = ['match', ['get', 'kind'], 'river', RIVER_COLOR, 'cable', '#D9B062', 'drift', '#9FB7C9', 'legend', '#B9A7D6', 'myth', '#E2BE78', '#C98C6B'] as unknown as string

type ZoomBand = 'world' | 'region' | 'local'
const zoomBand = (z: number): ZoomBand => (z < 3.5 ? 'world' : z <= 6.5 ? 'region' : 'local')

/** Rough on-screen half-sizes of each pin in the region and local bands, for label placement. */
const PIN_HALF: Record<PinEntry['group'], [number, number]> = {
  lighthouse: [11, 22],
  wreck: [12, 12],
  pirate: [13, 13],
  waypoint: [12, 12],
  stream: [12, 12],
  maritime: [12, 12],
}

/** Which label wins when two pins crowd each other: named landmarks first, then lights, wrecks, pirates. */
const LABEL_RANK: Record<PinEntry['group'], number> = { maritime: 0, lighthouse: 1, wreck: 2, pirate: 3, waypoint: 4, stream: 5 }
/** Clear space kept around every text pill, in px. */
const LABEL_PAD = 6
/**
 * Two pins closer than this on screen (Cape Horn and Cape Horn Light) share one
 * label: the selected or higher-ranked pin keeps its text until zooming in
 * pulls them apart.
 */
const NEIGHBOUR_PX = 50

/** Pins closer than this on screen fold into one bubble (none once zoomed in close). */
const CLUSTER_PX: Record<ZoomBand, number> = { world: 28, region: 30, local: 0 }

const VOYAGE_SOURCE = 'atlas-voyages'
const PIRATE_ROUTE_SOURCE = 'atlas-pirate-routes'

/** Owns every curated pin and line on the globe; renders no React DOM itself. */
export function AtlasLayers({ map, layers, pirateMode, pirateEra, selection, onSelect }: Props) {
  const pins = useRef(new Map<string, PinEntry>())
  /** Keys of the pins whose markers are on the map: only pins of visible layers are attached. */
  const attachedRef = useRef(new Set<string>())
  const relabel = useRef<() => void>(() => {})
  /** Draws voyage lines on and sails the little ship between stops. */
  const sailer = useRef<VoyageSailer | null>(null)
  const voyageLines = useRef(new Map<string, [number, number][]>())
  /** Voyages shown on the globe, and those still drawing themselves (hidden from the full line meanwhile). */
  const shownVoyages = useRef<string[] | null>(null)
  const drawingVoyages = useRef<string[]>([])
  const applyVoyageFilter = useRef<() => void>(() => {})
  const lastSelection = useRef<Selection | null>(null)
  const onSelectRef = useRef(onSelect)
  useEffect(() => {
    onSelectRef.current = onSelect
  })

  // ---- build once per map --------------------------------------------------
  useEffect(() => {
    const select = (s: Selection) => onSelectRef.current(s)
    const attached = attachedRef.current
    const add = (key: string, entry: Omit<PinEntry, 'marker' | 'lngLat'>, lngLat: [number, number], anchor: 'center' | 'bottom' = 'center') => {
      attachLabel(entry.el, entry.name, entry.sub)
      // Not added to the map yet: the visibility pass attaches only the pins whose layer is shown.
      const marker = new Marker({ element: entry.el, anchor, opacityWhenCovered: 0 }).setLngLat(lngLat)
      pins.current.set(key, { ...entry, marker, lngLat })
    }

    for (const l of LIGHTHOUSES) {
      const state = lightState(l)
      // A numeric `built` is a first-lighting year; a string (e.g. a replica) is
      // a building date and is labelled as one.
      const builtText = typeof l.built === 'number' ? `First lit ${l.built}` : `Built ${l.built}`
      const sub = state === 'lit' ? l.character : state === 'historical' ? `Historical light · ${builtText}` : builtText
      add(`lighthouse:${l.id}`, { el: lighthousePin(l.name, l.character, () => select({ kind: 'lighthouse', id: l.id }), state === 'historical'), group: 'lighthouse', year: firstYear(l.built) ?? undefined, name: l.name, sub }, [l.lon, l.lat], 'bottom')
    }
    for (const w of SHIPWRECKS) {
      const y = Number(String(w.date).match(/\d{4}/)?.[0])
      add(
        `wreck:${w.id}`,
        { el: wreckPin(w.name, !!w.isPirate, () => select({ kind: 'wreck', id: w.id })), group: 'wreck', isPirate: w.isPirate, years: y ? [y, y] : undefined, year: y || undefined, name: w.name, sub: `Lost ${w.date}` },
        [w.lon, w.lat],
      )
    }
    for (const p of PIRATE_SITES) {
      add(`pirate:${p.id}`, { el: pirateSitePin(p.name, () => select({ kind: 'pirate', id: p.id })), group: 'pirate', years: p.years, year: p.years[0], chapter: pirateChapter(p), name: p.name, sub: p.era }, [p.lon, p.lat])
    }
    for (const m of MARITIME_LANDMARKS) {
      // The wonders draw their own markers and uncertainty zones (WondersLayer).
      if (isWonder(m) || m.category === 'trade-route' || m.category === 'aviation' || m.category === 'hurricane') continue
      add(`maritime:${m.id}`, { el: maritimePin(m.name, m.category, () => select({ kind: 'maritime', id: m.id })), group: 'maritime', category: m.category, year: m.category === 'battle' ? (firstYear(m.date) ?? undefined) : undefined, tradition: m.myth?.tradition, name: m.name, sub: m.myth ? m.myth.figures : `${MARITIME_CATEGORY_LABEL[m.category]} · ${m.date}` }, [m.lon, m.lat])
    }
    for (const c of LIVESTREAMS) {
      add(`stream:${c.id}`, { el: streamPin(c.name, () => select({ kind: 'stream', id: c.id })), group: 'stream', name: c.name, sub: 'Livestream' }, [c.lon, c.lat])
    }
    for (const v of VOYAGES) {
      v.route.filter(isWaypoint).forEach((wp, i) => {
        const el = waypointPin(
          i + 1,
          `${v.ship}, stop ${i + 1}: ${wp.name}, ${wp.date}`,
          v.color,
          () => select({ kind: 'waypoint', voyageId: v.id, index: i }),
          legAzimuth(v.route, wp),
        )
        add(`waypoint:${v.id}:${i}`, { el, group: 'waypoint', voyageId: v.id, year: firstYear(v.years) ?? undefined, name: wp.name, sub: `${v.ship} · ${wp.date}` }, [wp.lon, wp.lat])
      })
    }

    map.addSource(VOYAGE_SOURCE, {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: VOYAGES.map((v) => ({
          type: 'Feature',
          properties: { id: v.id, color: v.color },
          geometry: { type: 'LineString', coordinates: routeLine(v.route) },
        })),
      },
    })
    addAtlasLayer(map, {
      id: 'voyage-glow',
      type: 'line',
      source: VOYAGE_SOURCE,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': ['get', 'color'], 'line-width': 7, 'line-blur': 6, 'line-opacity': 0.35 },
    })
    addAtlasLayer(map, {
      id: 'voyage-line',
      type: 'line',
      source: VOYAGE_SOURCE,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': ['get', 'color'], 'line-width': 2, 'line-dasharray': [3, 2] },
    })
    for (const v of VOYAGES) voyageLines.current.set(v.id, routeLine(v.route) as [number, number][])
    const sail = new VoyageSailer(map, (ids) => {
      drawingVoyages.current = ids
      applyVoyageFilter.current()
    })
    sailer.current = sail
    addAtlasLayer(map, {
      id: 'voyage-sail-glow',
      type: 'line',
      source: SAIL_SOURCE,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': ['get', 'color'], 'line-width': 7, 'line-blur': 6, 'line-opacity': 0.35 },
    })
    addAtlasLayer(map, {
      id: 'voyage-sail-line',
      type: 'line',
      source: SAIL_SOURCE,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': ['get', 'color'], 'line-width': 2, 'line-dasharray': [3, 2] },
    })

    map.addSource(PIRATE_ROUTE_SOURCE, {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: PIRATE_SITES.filter((p) => p.path).map((p) => ({
          type: 'Feature',
          properties: { id: p.id, treasure: p.routeStyle === 'treasure' },
          geometry: { type: 'LineString', coordinates: smoothLine(p.path!) },
        })),
      },
    })
    addAtlasLayer(map, {
      id: 'pirate-route-glow',
      type: 'line',
      source: PIRATE_ROUTE_SOURCE,
      layout: { visibility: 'none', 'line-cap': 'round' },
      paint: { 'line-color': ['case', ['get', 'treasure'], '#C9D6E3', '#D9B062'], 'line-width': 8, 'line-blur': 7, 'line-opacity': 0.35 },
    })
    addAtlasLayer(map, {
      id: 'pirate-route-line',
      type: 'line',
      source: PIRATE_ROUTE_SOURCE,
      layout: { visibility: 'none', 'line-cap': 'round' },
      paint: {
        'line-color': ['case', ['get', 'treasure'], '#C9D6E3', '#D9B062'],
        'line-width': ['case', ['get', 'treasure'], 1.8, 2.2],
        'line-dasharray': [1, 2.2],
      },
    })

    map.addSource(ATLAS_ROUTE_SOURCE, {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: [
          ...MARITIME_LANDMARKS.filter((m) => m.route).map((m) => ({
            type: 'Feature' as const,
            properties: { id: m.id, kind: m.routeKind ?? 'course' },
            geometry: { type: 'LineString' as const, coordinates: m.routeKind === 'cable' ? smoothLine(m.route!) : unwrap(m.route!) },
          })),
          ...MYTHIC_VOYAGES.map((v) => ({
            type: 'Feature' as const,
            properties: { id: v.id, kind: 'myth' },
            geometry: { type: 'LineString' as const, coordinates: smoothLine(v.path) },
          })),
        ],
      },
    })
    addAtlasLayer(map, {
      id: 'atlas-route-glow',
      type: 'line',
      source: ATLAS_ROUTE_SOURCE,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': ROUTE_COLOR, 'line-width': 6, 'line-blur': 5, 'line-opacity': 0 },
    })
    addAtlasLayer(map, {
      id: 'atlas-route-line',
      type: 'line',
      source: ATLAS_ROUTE_SOURCE,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        // Great rivers run in solid teal, wider as you zoom in; every other line is the brass route colour.
        'line-color': ['match', ['get', 'kind'], 'river', RIVER_COLOR, ROUTE_COLOR],
        'line-width': ['match', ['get', 'kind'], 'cable', 1.6, 'myth', 1.9, 'river', ['interpolate', ['linear'], ['zoom'], 1, 1.6, 6, 2.8, 10, 4], 1.4] as unknown as number,
        'line-opacity': 0.75,
        'line-dasharray': ['match', ['get', 'kind'], 'cable', ['literal', [4, 1.5]], 'drift', ['literal', [0.6, 1.8]], 'myth', ['literal', [3, 2.2]], 'river', ['literal', [1, 0]], ['literal', [2, 2]]] as unknown as number[],
      },
    })

    // Hide pins on the far side of the globe. A point that projects to the screen
    // and unprojects back to somewhere else is behind the visible hemisphere.
    // The same pass sets the zoom band and, once the camera rests, places labels.
    const container = map.getContainer()
    let band: ZoomBand | null = null
    let frame = 0
    let timer = 0
    let last = 0
    const occlude = () => {
      frame = 0
      last = performance.now()
      const next = zoomBand(map.getZoom())
      // Heading-rotated marks (voyage ships) counter-rotate with the chart.
      container.style.setProperty('--kl-map-bearing', `${map.getBearing().toFixed(1)}deg`)
      if (next !== band) {
        if (band) container.classList.remove(`kl-zoom-${band}`)
        container.classList.add(`kl-zoom-${next}`)
        band = next
      }
      for (const [key, p] of pins.current) {
        // Only pins on the map and not filtered out need the far-side test.
        if (!attached.has(key) || p.el.classList.contains('kl-hidden')) continue
        p.el.classList.toggle('kl-occluded', behind(p.lngLat))
      }
      for (const b of bubbles) b.el.classList.toggle('kl-occluded', behind(b.lngLat))
      // Bubbles regroup as the globe turns or zooms, not only once it rests.
      cluster()
    }
    const behind = (lngLat: [number, number]) => {
      const [lon, lat] = lngLat
      const back = map.unproject(map.project(lngLat))
      const φ1 = (lat * Math.PI) / 180
      const φ2 = (back.lat * Math.PI) / 180
      const Δλ = ((back.lng - lon) * Math.PI) / 180
      const cos = Math.sin(φ1) * Math.sin(φ2) + Math.cos(φ1) * Math.cos(φ2) * Math.cos(Δλ)
      const angle = (Math.acos(Math.min(1, Math.max(-1, cos))) * 180) / Math.PI
      return angle > 1.5
    }

    /**
     * Pin bubbles. Zoomed out, pins nearly on top of each other fold into one
     * brass bubble with their count; a tap zooms in until they part. The
     * selected pin, a Focused Beacon and voyage stops always stand alone.
     * Bubbles are reused where a group stays put, so they do not blink as the
     * globe comes to rest.
     */
    interface Bubble {
      marker: Marker
      el: HTMLButtonElement
      lngLat: [number, number]
      members: [number, number][]
      x: number
      y: number
      /** The running glide, if any. */
      tween: number
    }
    let bubbles: Bubble[] = []
    const reducedMotion = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const zoomInto = (b: Bubble) => {
      const [lon0] = b.lngLat
      // Unwrap longitudes around the bubble so a group across the antimeridian keeps a tight box.
      const lons = b.members.map(([lon]) => lon0 + ((((lon - lon0) % 360) + 540) % 360) - 180)
      const lats = b.members.map(([, lat]) => lat)
      const w = Math.max(...lons) - Math.min(...lons)
      const h = Math.max(...lats) - Math.min(...lats)
      const z = map.getZoom()
      if (w < 0.05 && h < 0.05) {
        map.easeTo({ center: b.lngLat, zoom: Math.max(z + 2.5, 7), duration: 900, essential: true })
        return
      }
      map.fitBounds(
        [
          [Math.min(...lons), Math.min(...lats)],
          [Math.max(...lons), Math.max(...lats)],
        ],
        { padding: 90, maxZoom: Math.max(z + 3, 7), duration: 1000, essential: true },
      )
    }
    const cluster = () => {
      const radius = CLUSTER_PX[band ?? 'world']
      const { clientWidth: W, clientHeight: H } = container
      const points: ClusterInput<PinEntry>[] = []
      for (const [key, p] of pins.current) {
        const c = p.el.classList
        c.remove('kl-clustered')
        if (!radius || !attached.has(key) || p.group === 'waypoint') continue
        if (c.contains('kl-hidden') || c.contains('kl-occluded') || c.contains('is-selected') || c.contains('kl-beacon')) continue
        const pt = map.project(p.lngLat)
        if (pt.x < -20 || pt.y < -20 || pt.x > W + 20 || pt.y > H + 20) continue
        points.push({ item: p, x: pt.x, y: pt.y })
      }
      points.sort((a, b) => LABEL_RANK[a.item.group] - LABEL_RANK[b.item.group])
      const groups = radius ? groupByScreen(points, radius).filter((g) => g.members.length > 1) : []
      const old = bubbles
      // Where each old bubble sits now: the globe may have turned since it was placed.
      for (const b of old) {
        const pt = map.project(b.marker.getLngLat())
        b.x = pt.x
        b.y = pt.y
      }
      const next: Bubble[] = []
      for (const g of groups) {
        for (const m of g.members) m.item.el.classList.add('kl-clustered')
        const ll = map.unproject([g.x, g.y])
        const lngLat: [number, number] = [ll.lng, ll.lat]
        // Reuse the nearest old bubble within reach; otherwise make one, which pops in.
        let reuse = -1
        let bestD = radius
        old.forEach((b, i) => {
          const d = Math.hypot(b.x - g.x, b.y - g.y)
          if (d <= bestD) {
            bestD = d
            reuse = i
          }
        })
        let b: Bubble
        if (reuse >= 0) {
          b = old.splice(reuse, 1)[0]
          glide(b, lngLat, Math.hypot(b.x - g.x, b.y - g.y))
        } else {
          const holder: { b?: Bubble } = {}
          const el = clusterBubble(() => holder.b && zoomInto(holder.b))
          el.classList.add('kl-cluster-enter')
          el.addEventListener('animationend', () => el.classList.remove('kl-cluster-enter'), { once: true })
          const marker = new Marker({ element: el, opacityWhenCovered: 0 }).setLngLat(lngLat).addTo(map)
          b = { marker, el, lngLat, members: [], x: g.x, y: g.y, tween: 0 }
          holder.b = b
        }
        b.lngLat = lngLat
        b.x = g.x
        b.y = g.y
        b.members = g.members.map((m) => m.item.lngLat)
        setBubbleCount(b.el, g.members.length)
        next.push(b)
      }
      // Bubbles no longer needed fade out rather than vanish.
      for (const b of old) {
        cancelAnimationFrame(b.tween)
        b.el.classList.add('kl-cluster-gone')
        window.setTimeout(() => b.marker.remove(), 260)
      }
      bubbles = next
    }
    /** Slides a reused bubble to its group's new middle over a short beat, rather than jumping. */
    const glide = (b: Bubble, to: [number, number], px: number) => {
      cancelAnimationFrame(b.tween)
      const from = b.marker.getLngLat()
      if (px < 1.5 || reducedMotion()) {
        b.marker.setLngLat(to)
        return
      }
      // Longitudes are eased the short way round.
      const dLon = ((((to[0] - from.lng) % 360) + 540) % 360) - 180
      const start = performance.now()
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / 180)
        const e = 1 - Math.pow(1 - t, 3)
        b.marker.setLngLat([from.lng + dLon * e, from.lat + (to[1] - from.lat) * e])
        b.tween = t < 1 ? requestAnimationFrame(step) : 0
      }
      b.tween = requestAnimationFrame(step)
    }
    // At most one occlusion pass every 100 ms while the globe moves, with a final pass at rest.
    const OCCLUDE_MS = 100
    const schedule = () => {
      if (frame || timer) return
      const wait = OCCLUDE_MS - (performance.now() - last)
      if (wait <= 0) frame = requestAnimationFrame(occlude)
      else
        timer = window.setTimeout(() => {
          timer = 0
          frame = requestAnimationFrame(occlude)
        }, wait)
    }

    /**
     * Greedy label placement: selected pin first, then by rank. A label is shown
     * only if its padded box clears every visible pin and every label already
     * placed, and no labelled pin sits within NEIGHBOUR_PX of its own pin.
     */
    let labelFrame = 0
    const placeLabels = () => {
      labelFrame = 0
      occlude()
      const local = band === 'local'
      const { clientWidth: W, clientHeight: H } = container
      const shown: { key: string; p: PinEntry; x: number; y: number }[] = []
      for (const [key, p] of pins.current) {
        p.el.classList.remove('kl-label-on', 'kl-label-left')
        if (band === 'world' || p.el.classList.contains('kl-hidden') || p.el.classList.contains('kl-occluded') || p.el.classList.contains('kl-clustered')) continue
        const pt = map.project(p.lngLat)
        if (pt.x < -40 || pt.y < -40 || pt.x > W + 40 || pt.y > H + 40) continue
        // Lighthouse pins hang above their point; centre the box on the lantern.
        const y = p.group === 'lighthouse' ? pt.y - PIN_HALF.lighthouse[1] * (local ? 1 : 0.5) : pt.y
        shown.push({ key, p, x: pt.x, y })
      }
      if (band === 'world') return
      const CELL = 80
      const grid = new Map<string, number[][]>()
      const cells = (b: number[]) => {
        const out: string[] = []
        for (let cx = Math.floor(b[0] / CELL); cx <= Math.floor(b[2] / CELL); cx++)
          for (let cy = Math.floor(b[1] / CELL); cy <= Math.floor(b[3] / CELL); cy++) out.push(`${cx},${cy}`)
        return out
      }
      const insert = (b: number[]) => {
        for (const c of cells(b)) {
          const list = grid.get(c)
          if (list) list.push(b)
          else grid.set(c, [b])
        }
      }
      const hits = (b: number[]) =>
        cells(b).some((c) => grid.get(c)?.some((o) => o !== b && b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]))
      const scale = local ? 1 : 0.62
      for (const b of bubbles) insert([b.x - 16, b.y - 16, b.x + 16, b.y + 16])
      for (const s of shown) {
        const [hw, hh] = PIN_HALF[s.p.group]
        insert([s.x - hw * scale, s.y - hh * scale, s.x + hw * scale, s.y + hh * scale])
      }
      const selected = shown.filter((s) => s.p.el.classList.contains('is-selected'))
      const rest = shown
        .filter((s) => !s.p.el.classList.contains('is-selected'))
        .sort((a, b) => LABEL_RANK[a.p.group] - LABEL_RANK[b.p.group] || a.p.name.length - b.p.name.length)
      const labelled: { x: number; y: number }[] = []
      for (const s of [...selected, ...rest]) {
        const isSel = selected.includes(s)
        if (!isSel && labelled.some((o) => Math.hypot(o.x - s.x, o.y - s.y) < NEIGHBOUR_PX)) continue
        const [hw] = PIN_HALF[s.p.group]
        const text = Math.max(s.p.name.length * 6.4, local && s.p.sub ? s.p.sub.length * 5.9 : 0)
        const w = Math.min(190, text) + 4
        const h = local && s.p.sub ? 28 : 15
        const right = [s.x + hw * scale + 1, s.y - h / 2, s.x + hw * scale + 1 + w, s.y + h / 2]
        const left = [s.x - hw * scale - 1 - w, s.y - h / 2, s.x - hw * scale - 1, s.y + h / 2]
        // The selected place is always labelled; others only where there is room, right side first.
        // Padding on every side but the one against the label's own pin.
        const padR = [right[0], right[1] - LABEL_PAD, right[2] + LABEL_PAD, right[3] + LABEL_PAD]
        const padL = [left[0] - LABEL_PAD, left[1] - LABEL_PAD, left[2], left[3] + LABEL_PAD]
        const fitsRight = right[2] < W - 4 && !hits(padR)
        const fitsLeft = !fitsRight && left[0] > 4 && !hits(padL)
        if (fitsRight || fitsLeft || isSel) {
          insert(fitsLeft ? padL : padR)
          labelled.push({ x: s.x, y: s.y })
          s.p.el.classList.add('kl-label-on')
          s.p.el.classList.toggle('kl-label-left', fitsLeft)
        }
      }
    }
    const scheduleLabels = () => {
      if (!labelFrame) labelFrame = requestAnimationFrame(placeLabels)
    }
    relabel.current = scheduleLabels
    map.on('move', schedule)
    map.on('resize', schedule)
    map.on('moveend', scheduleLabels)
    map.on('resize', scheduleLabels)
    schedule()
    scheduleLabels()

    const current = pins.current
    return () => {
      map.off('move', schedule)
      map.off('resize', schedule)
      map.off('moveend', scheduleLabels)
      map.off('resize', scheduleLabels)
      cancelAnimationFrame(frame)
      window.clearTimeout(timer)
      cancelAnimationFrame(labelFrame)
      relabel.current = () => {}
      for (const b of bubbles) {
        cancelAnimationFrame(b.tween)
        b.marker.remove()
      }
      bubbles = []
      sailer.current = null
      applyVoyageFilter.current = () => {}
      shownVoyages.current = null
      if (band) container.classList.remove(`kl-zoom-${band}`)
      for (const [key, p] of current) if (attached.has(key)) p.marker.remove()
      attached.clear()
      current.clear()
      for (const id of ['voyage-sail-glow', 'voyage-sail-line', 'voyage-glow', 'voyage-line', 'pirate-route-glow', 'pirate-route-line', 'atlas-route-glow', 'atlas-route-line']) {
        if (map.getLayer(id)) map.removeLayer(id)
      }
      for (const id of [VOYAGE_SOURCE, PIRATE_ROUTE_SOURCE, ATLAS_ROUTE_SOURCE]) {
        if (map.getSource(id)) map.removeSource(id)
      }
      sail.destroy()
    }
  }, [map])

  const tradition = useStore(mythFilter)
  const eraActive = useStore(eraOn)
  const eraLimit = useStore(eraYear)
  // ---- apply visibility, filter emphasis and selection ------------------------
  useEffect(() => {
    const selected = selectionKey(selection)
    const onMap = attachedRef.current
    map.getContainer().classList.toggle('kl-pirate-mode', pirateMode)

    for (const [key, p] of pins.current) {
      let visible = true
      let dim = false
      switch (p.group) {
        case 'lighthouse':
          visible = layers.lighthouses
          dim = pirateMode
          break
        case 'wreck':
          visible = layers.shipwrecks || (pirateMode && !!p.isPirate && inPirateEra(p.years, pirateEra))
          dim = pirateMode && !p.isPirate
          break
        case 'pirate':
          visible = pirateMode && pirateSiteInEra(p.chapter!, p.years!, pirateEra)
          break
        case 'waypoint':
          visible = !!layers.voyages[p.voyageId!]
          dim = pirateMode
          break
        case 'stream':
          visible = layers.livestreams
          dim = pirateMode
          break
        case 'maritime':
          visible = !!layers[CATEGORY_LAYER[p.category!]] && (!p.tradition || tradition === 'all' || p.tradition === tradition)
          dim = pirateMode
          break
      }
      if (visible && !inEra(p.year, eraActive, eraLimit)) visible = false
      // A place reached by search, Surprise Me, the chest or a crossover while its
      // layer is off still shows, as a Focused Beacon, for as long as it is selected.
      const isSelected = key === selected
      const beacon = isSelected && !visible
      if (beacon) visible = true
      p.el.classList.toggle('kl-hidden', !visible)
      // Attach a pin's marker the first time its layer shows, and take it off the map when hidden,
      // so the map holds DOM nodes only for the layers in view.
      if (visible && !onMap.has(key)) {
        p.marker.addTo(map)
        onMap.add(key)
        // A layer switched on ripples in: each pin pops up a beat after its neighbours.
        p.el.style.setProperty('--kl-enter-delay', `${Math.round(Math.random() * 420)}ms`)
        p.el.classList.add('kl-pin-enter')
        p.el.addEventListener('animationend', () => p.el.classList.remove('kl-pin-enter'), { once: true })
      } else if (!visible && onMap.has(key)) {
        p.marker.remove()
        onMap.delete(key)
      }
      p.el.classList.toggle('kl-dim', visible && dim && !beacon)
      p.el.classList.toggle('is-selected', isSelected)
      p.el.classList.toggle('kl-beacon', beacon)
      // Pins are reached by Search and the Directory, not by Tab: only the selected pin takes a
      // tab stop, so keyboard users do not walk through hundreds of markers to reach the controls.
      p.el.setAttribute('tabindex', visible && isSelected ? '0' : '-1')
    }

    const shown = Object.entries(layers.voyages)
      .filter(([id, on]) => on && inEra(firstYear(VOYAGES.find((v) => v.id === id)?.years), eraActive, eraLimit))
      .map(([id]) => id)
    // A voyage switched on draws itself from its first stop; one switched off stops at once.
    const before = shownVoyages.current
    const sail = sailer.current
    const added = before ? shown.filter((id) => !before.includes(id)) : []
    // A preset that lights every voyage at once just shows them: a few dozen lines redrawn
    // each frame would stutter, and the motion is meant for one voyage at a time.
    if (sail && before && added.length <= 3) {
      for (const id of added) {
        const line = voyageLines.current.get(id)
        const v = VOYAGES.find((x) => x.id === id)
        if (line && v) sail.draw(id, v.color, line)
      }
    }
    if (sail && before) for (const id of before) if (!shown.includes(id)) sail.cancel(id)
    shownVoyages.current = shown
    applyVoyageFilter.current = () => {
      const drawn = (shownVoyages.current ?? []).filter((id) => !drawingVoyages.current.includes(id))
      for (const id of ['voyage-glow', 'voyage-line']) map.setFilter(id, ['in', ['get', 'id'], ['literal', drawn]])
    }
    applyVoyageFilter.current()
    // Moving from one stop of a voyage to another sails the little ship along that stretch.
    const prev = lastSelection.current
    lastSelection.current = selection
    if (sail && prev?.kind === 'waypoint' && selection?.kind === 'waypoint' && prev.voyageId === selection.voyageId && prev.index !== selection.index && shown.includes(selection.voyageId)) {
      const v = VOYAGES.find((x) => x.id === selection.voyageId)
      const line = voyageLines.current.get(selection.voyageId)
      const stops = v?.route.filter(isWaypoint)
      const a = stops?.[prev.index]
      const b = stops?.[selection.index]
      if (v && line && a && b) {
        const i = nearestVertex(line, [a.lon, a.lat])
        const j = nearestVertex(line, [b.lon, b.lat])
        const stretch = i <= j ? line.slice(i, j + 1) : line.slice(j, i + 1).reverse()
        sail.sail(v.id, v.color, stretch)
      }
    }
    map.setPaintProperty('voyage-line', 'line-opacity', pirateMode ? 0.3 : 0.95)
    map.setPaintProperty('voyage-glow', 'line-opacity', pirateMode ? 0.08 : 0.35)
    map.setPaintProperty('voyage-sail-line', 'line-opacity', pirateMode ? 0.3 : 0.95)
    map.setPaintProperty('voyage-sail-glow', 'line-opacity', pirateMode ? 0.08 : 0.35)
    relabel.current()
    const atlasRoutes = MARITIME_LANDMARKS.filter((m) => m.route && (layers[CATEGORY_LAYER[m.category]] || selected === `maritime:${m.id}`)).map((m) => m.id)
    // The mythic voyages: shown with their switch (and the myths layer), or with a myth on them that is open.
    const mythsShown = layers.myths && layers.mythVoyages
    const openOn = selection?.kind === 'maritime' ? voyagesThrough(selection.id).map((x) => x.voyage.id) : []
    for (const v of MYTHIC_VOYAGES) if (mythsShown || openOn.includes(v.id)) atlasRoutes.push(v.id)
    const chosen = selection?.kind === 'maritime' ? (openOn[0] ?? selection.id) : ''
    map.setFilter('atlas-route-line', ['in', ['get', 'id'], ['literal', atlasRoutes]])
    map.setFilter('atlas-route-glow', ['==', ['get', 'id'], chosen])
    map.setPaintProperty('atlas-route-glow', 'line-opacity', chosen ? 0.55 : 0)
    map.setPaintProperty('atlas-route-line', 'line-opacity', pirateMode ? 0.3 : 0.75)
    const routes = PIRATE_SITES.filter((r) => r.path && pirateSiteInEra(pirateChapter(r), r.years, pirateEra) && inEra(r.years[0], eraActive, eraLimit)).map((r) => r.id)
    for (const id of ['pirate-route-glow', 'pirate-route-line']) {
      map.setLayoutProperty(id, 'visibility', pirateMode ? 'visible' : 'none')
      map.setFilter(id, ['in', ['get', 'id'], ['literal', routes]])
    }
  }, [map, layers, pirateMode, pirateEra, selection, tradition, eraActive, eraLimit])

  return null
}
