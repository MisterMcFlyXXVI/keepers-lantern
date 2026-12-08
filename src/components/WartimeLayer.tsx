import type { FilterSpecification, Map as MLMap, PaddingOptions } from 'maplibre-gl'
import type { Feature, FeatureCollection, LineString, MultiPolygon, Point } from 'geojson'
import { useEffect, useRef } from 'react'
import { factionColor, findCampaign, findPhase, turningBattle, type Campaign, type CampaignPhase, type ControlStatus, type LonLat, type ZoneProps } from '../data/wartime/wartimeCampaigns'
import { addAtlasLayer } from '../lib/basemaps'
import { smoothLine, unwrap } from '../lib/curves'
import { clipToCoast } from '../lib/historicBorders'
import { registerMapClick } from '../lib/mapClick'
import { useStore } from '../lib/persisted'
import { activeCampaign, campaignCamera, campaignPhase, campaignPlaying, PLAY_STEP_MS, stepCampaign } from '../lib/wartime'
import type { Selection } from '../state'

/**
 * Wartime Frontlines & Campaigns on the globe: one phase of the active campaign.
 *
 * - Zones of control: a faction's core lands tinted at 0.22; occupied and
 *   contested lands tinted lightly under a diagonal hatch (drawn on an
 *   offscreen canvas, one per colour). Clipped to the coast by the borders worker.
 * - Frontlines: a wide antique-brass halo under a dashed #D94E34 line.
 * - Campaign arrows: curved dashed lines (the dash says offensive, amphibious,
 *   blockade or retreat) with an arrowhead turned to the line's last heading.
 * - Key battles: crossed-sword beads, the turning point larger.
 *
 * Changing phase cross-fades: the old phase fades out, the new one fades in.
 * A tap on a battle, a zone, a front or an arrow opens its dispatch.
 */

const BRASS = '#C8A252'
const FRONT_RED = '#D94E34'
const FADE_MS = 320

const SRC = { zones: 'wt-zones', fronts: 'wt-fronts', arrows: 'wt-arrows', heads: 'wt-heads', battles: 'wt-battles' } as const
const LAYER = {
  core: 'wt-zone-core',
  tint: 'wt-zone-tint',
  hatch: 'wt-zone-hatch',
  edge: 'wt-zone-edge',
  frontHalo: 'wt-front-halo',
  front: 'wt-front',
  arrowCasing: 'wt-arrow-casing',
  offensive: 'wt-arrow-offensive',
  amphibious: 'wt-arrow-amphibious',
  blockade: 'wt-arrow-blockade',
  retreat: 'wt-arrow-retreat',
  arrowHit: 'wt-arrow-hit',
  head: 'wt-arrow-head',
  ring: 'wt-battle-ring',
  battle: 'wt-battle',
} as const
const ALL_LAYERS = Object.values(LAYER)
const HEAD_ICON = 'wt-arrowhead'
const BATTLE_ICON = 'wt-battle-icon'

/** Each layer's opacity paint property and its full value, for the cross-fade. */
const OPACITY: [string, string, number][] = [
  [LAYER.core, 'fill-opacity', 0.22],
  [LAYER.tint, 'fill-opacity', 0.1],
  [LAYER.hatch, 'fill-opacity', 0.9],
  [LAYER.edge, 'line-opacity', 0.55],
  [LAYER.frontHalo, 'line-opacity', 0.55],
  [LAYER.front, 'line-opacity', 1],
  [LAYER.arrowCasing, 'line-opacity', 0.45],
  [LAYER.offensive, 'line-opacity', 0.95],
  [LAYER.amphibious, 'line-opacity', 0.95],
  [LAYER.blockade, 'line-opacity', 0.95],
  [LAYER.retreat, 'line-opacity', 0.75],
  [LAYER.head, 'icon-opacity', 0.95],
  [LAYER.battle, 'icon-opacity', 1],
  [LAYER.ring, 'circle-stroke-opacity', 1],
]

/* ------------------------------------------------------------------ artwork */

const hatchId = (status: ControlStatus, color: string) => `wt-hatch-${status}-${color.replace('#', '')}`

/** A diagonal hatch in a faction's colour: single for occupied land, crossed for contested. */
function hatchImage(status: ControlStatus, color: string) {
  const ratio = 2
  const size = 10 * ratio
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const g = c.getContext('2d')!
  g.strokeStyle = color
  g.lineWidth = 1.4 * ratio
  g.globalAlpha = 0.75
  g.beginPath()
  for (const o of [-size, 0, size]) {
    g.moveTo(o, size)
    g.lineTo(o + size, 0)
  }
  if (status === 'contested') {
    for (const o of [-size, 0, size]) {
      g.moveTo(o, 0)
      g.lineTo(o + size, size)
    }
  }
  g.stroke()
  return { image: g.getImageData(0, 0, size, size), ratio }
}

/** An arrowhead pointing north, drawn white for SDF so each faction can colour it. */
function headImage() {
  const ratio = 2
  const size = 22 * ratio
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const g = c.getContext('2d')!
  g.fillStyle = '#fff'
  g.beginPath()
  g.moveTo(size / 2, 2 * ratio)
  g.lineTo(size - 3 * ratio, size - 4 * ratio)
  g.lineTo(size / 2, size - 8 * ratio)
  g.lineTo(3 * ratio, size - 4 * ratio)
  g.closePath()
  g.fill()
  return { image: g.getImageData(0, 0, size, size), ratio }
}

/** Crossed swords in a dark bead with a brass rim. */
function battleSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10.6" fill="#0B131E" fill-opacity=".92" stroke="${BRASS}" stroke-width="1.5"/>
    <path d="M7 7l9.2 9.2M17 7l-9.2 9.2" stroke="#F1E4C3" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M14.6 17.8l3.2-3.2M6.2 14.6l3.2 3.2" stroke="${FRONT_RED}" stroke-width="1.6" stroke-linecap="round"/>
  </svg>`
}

/* ------------------------------------------------------------------ geometry */

function chaikin(line: LonLat[], passes = 2): LonLat[] {
  let c = unwrap(line)
  for (let n = 0; n < passes && c.length > 2; n++) {
    const out: LonLat[] = [c[0]]
    for (let i = 0; i < c.length - 1; i++) {
      const [ax, ay] = c[i]
      const [bx, by] = c[i + 1]
      out.push([0.75 * ax + 0.25 * bx, 0.75 * ay + 0.25 * by], [0.25 * ax + 0.75 * bx, 0.25 * ay + 0.75 * by])
    }
    out.push(c[c.length - 1])
    c = out
  }
  return c
}

/** Degrees clockwise from north of the last stretch of a line. */
function endBearing(line: LonLat[]): number {
  const b = line[line.length - 1]
  const a = line[Math.max(0, line.length - 3)]
  const k = Math.cos((b[1] * Math.PI) / 180)
  return (Math.atan2((b[0] - a[0]) * k, b[1] - a[1]) * 180) / Math.PI
}

interface Drawn {
  zones: FeatureCollection
  fronts: FeatureCollection
  arrows: FeatureCollection
  heads: FeatureCollection
  battles: FeatureCollection
  hatches: { status: ControlStatus; color: string }[]
}

const EMPTY: FeatureCollection = { type: 'FeatureCollection', features: [] }

function zoneFeatures(c: Campaign, phase: CampaignPhase): Feature<MultiPolygon, ZoneProps & Record<string, unknown>>[] {
  return phase.zones.features.map((f, idx) => {
    const color = factionColor(c, f.properties.faction)
    return {
      type: 'Feature',
      properties: { ...f.properties, idx, color, hatch: hatchId(f.properties.controlStatus, color) },
      geometry: f.geometry,
    }
  })
}

/** Zones clipped to the coast, once per phase; null if the worker could not shape them. */
const clipped = new Map<string, Promise<Feature<MultiPolygon, Record<string, unknown>>[] | null>>()
function clippedZones(c: Campaign, phase: CampaignPhase) {
  const key = `${c.id}:${phase.phaseId}`
  let p = clipped.get(key)
  if (!p) {
    p = clipToCoast(zoneFeatures(c, phase))
    p.then(
      (r) => void (r === null && clipped.delete(key)),
      () => void clipped.delete(key),
    )
    clipped.set(key, p)
  }
  return p
}

async function drawPhase(c: Campaign, phase: CampaignPhase): Promise<Drawn> {
  const raw = zoneFeatures(c, phase)
  const shaped = (await clippedZones(c, phase).catch(() => null)) ?? raw
  const turning = turningBattle(phase)?.index ?? -1
  const arrows: Feature<LineString>[] = []
  const heads: Feature<Point>[] = []
  phase.campaignArrows.features.forEach((f, idx) => {
    const line = smoothLine(f.geometry.coordinates as LonLat[], 12)
    const color = factionColor(c, f.properties.faction)
    arrows.push({ type: 'Feature', properties: { ...f.properties, idx, color }, geometry: { type: 'LineString', coordinates: line } })
    heads.push({ type: 'Feature', properties: { color, bearing: endBearing(line) }, geometry: { type: 'Point', coordinates: line[line.length - 1] } })
  })
  const seen = new Set<string>()
  const hatches: Drawn['hatches'] = []
  for (const f of raw) {
    if (f.properties.controlStatus === 'core') continue
    const id = f.properties.hatch as string
    if (seen.has(id)) continue
    seen.add(id)
    hatches.push({ status: f.properties.controlStatus, color: f.properties.color as string })
  }
  return {
    zones: { type: 'FeatureCollection', features: shaped },
    fronts: {
      type: 'FeatureCollection',
      features: phase.frontlines.features.map((f, idx) => ({ type: 'Feature', properties: { ...f.properties, idx }, geometry: { type: 'LineString', coordinates: chaikin(f.geometry.coordinates as LonLat[]) } })),
    },
    arrows: { type: 'FeatureCollection', features: arrows },
    heads: { type: 'FeatureCollection', features: heads },
    battles: {
      type: 'FeatureCollection',
      features: phase.keyBattles.map((b, idx) => ({ type: 'Feature', properties: { idx, name: b.name, turning: idx === turning }, geometry: { type: 'Point', coordinates: [b.lon, b.lat] } })),
    },
    hatches,
  }
}

/* ------------------------------------------------------------------ the layer */

interface Props {
  map: MLMap
  selection: Selection | null
  onSelect: (s: Selection) => void
  /** The camera padding for the panels as they are now. */
  padding: () => PaddingOptions
}

export function WartimeLayer({ map, selection, onSelect, padding }: Props) {
  const campaignId = useStore(activeCampaign)
  const phaseId = useStore(campaignPhase)
  const playing = useStore(campaignPlaying)
  const camera = useStore(campaignCamera)
  const shownKey = useRef<string | null>(null)
  const drawSeq = useRef(0)
  const padRef = useRef(padding)
  const selRef = useRef({ selection, onSelect })
  useEffect(() => {
    padRef.current = padding
    selRef.current = { selection, onSelect }
  })

  // ---- sources, artwork and layers, once per map ------------------------------
  useEffect(() => {
    let disposed = false
    for (const id of Object.values(SRC)) map.addSource(id, { type: 'geojson', data: EMPTY })
    if (!map.hasImage(HEAD_ICON)) {
      const { image, ratio } = headImage()
      map.addImage(HEAD_ICON, image, { pixelRatio: ratio, sdf: true })
    }
    const notCore: FilterSpecification = ['!=', ['get', 'controlStatus'], 'core']
    const none = { visibility: 'none' as const }
    addAtlasLayer(map, { id: LAYER.core, type: 'fill', source: SRC.zones, filter: ['==', ['get', 'controlStatus'], 'core'], layout: none, paint: { 'fill-color': ['get', 'color'], 'fill-opacity': 0 } })
    addAtlasLayer(map, { id: LAYER.tint, type: 'fill', source: SRC.zones, filter: notCore, layout: none, paint: { 'fill-color': ['get', 'color'], 'fill-opacity': 0 } })
    addAtlasLayer(map, { id: LAYER.hatch, type: 'fill', source: SRC.zones, filter: notCore, layout: none, paint: { 'fill-pattern': ['get', 'hatch'], 'fill-opacity': 0, 'fill-antialias': false } })
    addAtlasLayer(map, {
      id: LAYER.edge,
      type: 'line',
      source: SRC.zones,
      layout: { ...none, 'line-join': 'round' },
      paint: { 'line-color': ['get', 'color'], 'line-width': ['interpolate', ['linear'], ['zoom'], 2, 0.8, 8, 1.6], 'line-opacity': 0 },
    })
    addAtlasLayer(map, {
      id: LAYER.frontHalo,
      type: 'line',
      source: SRC.fronts,
      layout: { ...none, 'line-join': 'round', 'line-cap': 'round' },
      paint: { 'line-color': BRASS, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 5, 7, 10], 'line-blur': 1.5, 'line-opacity': 0 },
    })
    addAtlasLayer(map, {
      id: LAYER.front,
      type: 'line',
      source: SRC.fronts,
      layout: { ...none, 'line-join': 'round' },
      paint: { 'line-color': FRONT_RED, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 2, 7, 3.4], 'line-dasharray': [3, 1.4], 'line-opacity': 0 },
    })
    addAtlasLayer(map, {
      id: LAYER.arrowCasing,
      type: 'line',
      source: SRC.arrows,
      layout: { ...none, 'line-join': 'round', 'line-cap': 'round' },
      paint: { 'line-color': '#0B131E', 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 4.5, 7, 7], 'line-opacity': 0 },
    })
    const arrowWidth = ['interpolate', ['linear'], ['zoom'], 1, 2.4, 7, 4] as unknown as number
    const dashes: [string, string, number[]][] = [
      [LAYER.offensive, 'offensive', [2.6, 1.1]],
      [LAYER.amphibious, 'amphibious', [1, 1.1]],
      [LAYER.blockade, 'naval-blockade', [0.3, 1.5]],
      [LAYER.retreat, 'retreat', [4, 2.2]],
    ]
    for (const [id, type, dash] of dashes)
      addAtlasLayer(map, {
        id,
        type: 'line',
        source: SRC.arrows,
        filter: ['==', ['get', 'type'], type],
        layout: { ...none, 'line-join': 'round', 'line-cap': type === 'naval-blockade' ? 'round' : 'butt' },
        paint: { 'line-color': ['get', 'color'], 'line-width': arrowWidth, 'line-dasharray': dash, 'line-opacity': 0 },
      })
    addAtlasLayer(map, { id: LAYER.arrowHit, type: 'line', source: SRC.arrows, layout: none, paint: { 'line-color': '#000', 'line-opacity': 0, 'line-width': 16 } })
    addAtlasLayer(map, {
      id: LAYER.head,
      type: 'symbol',
      source: SRC.heads,
      layout: {
        ...none,
        'icon-image': HEAD_ICON,
        'icon-size': ['interpolate', ['linear'], ['zoom'], 1, 0.55, 7, 0.9],
        'icon-rotate': ['get', 'bearing'],
        'icon-rotation-alignment': 'map',
        'icon-pitch-alignment': 'map',
        'icon-allow-overlap': true,
        'icon-ignore-placement': true,
      },
      paint: { 'icon-color': ['get', 'color'], 'icon-halo-color': '#0B131E', 'icon-halo-width': 1.2, 'icon-opacity': 0 },
    })
    addAtlasLayer(map, {
      id: LAYER.ring,
      type: 'circle',
      source: SRC.battles,
      filter: ['==', ['get', 'idx'], -1],
      layout: none,
      paint: { 'circle-radius': 16, 'circle-color': 'rgba(0,0,0,0)', 'circle-stroke-color': '#E9C46A', 'circle-stroke-width': 2, 'circle-stroke-opacity': 0, 'circle-pitch-alignment': 'map' },
    })
    const img = new Image(48, 48)
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(battleSvg())}`
    void img.decode().then(() => {
      if (disposed || map.getLayer(LAYER.battle)) return
      if (!map.hasImage(BATTLE_ICON)) map.addImage(BATTLE_ICON, img, { pixelRatio: 2 })
      addAtlasLayer(map, {
        id: LAYER.battle,
        type: 'symbol',
        source: SRC.battles,
        layout: {
          visibility: shownKey.current ? 'visible' : 'none',
          'icon-image': BATTLE_ICON,
          'icon-size': ['interpolate', ['linear'], ['zoom'], 1, ['case', ['get', 'turning'], 0.8, 0.6], 6, ['case', ['get', 'turning'], 1.05, 0.85]],
          'icon-allow-overlap': true,
        },
        paint: { 'icon-opacity': shownKey.current ? 1 : 0 },
      })
    })
    return () => {
      disposed = true
      shownKey.current = null
      if (!map.style) return
      for (const id of ALL_LAYERS) if (map.getLayer(id)) map.removeLayer(id)
      for (const id of Object.values(SRC)) if (map.getSource(id)) map.removeSource(id)
    }
  }, [map])

  // ---- the phase: fade out, swap the data, fade in ------------------------------
  useEffect(() => {
    const c = findCampaign(campaignId)
    const phase = findPhase(c, phaseId)
    const seq = ++drawSeq.current
    const setOpacity = (f: number) => {
      for (const [id, prop, full] of OPACITY) if (map.getLayer(id)) map.setPaintProperty(id, prop as 'fill-opacity', full * f)
    }
    const setVisible = (on: boolean) => {
      for (const id of ALL_LAYERS) if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none')
    }
    if (!c || !phase) {
      setOpacity(0)
      const t = window.setTimeout(() => {
        if (seq !== drawSeq.current) return
        setVisible(false)
        shownKey.current = null
      }, FADE_MS)
      return () => window.clearTimeout(t)
    }
    const key = `${c.id}:${phase.phaseId}`
    if (key === shownKey.current) return
    // Shape this campaign's other phases in the background, so Play runs smoothly.
    for (const p of c.phases) void clippedZones(c, p)
    const hadPhase = shownKey.current !== null
    if (hadPhase) setOpacity(0)
    const started = Date.now()
    let timer = 0
    void drawPhase(c, phase).then((d) => {
      if (seq !== drawSeq.current || !map.style) return
      const swap = () => {
        if (seq !== drawSeq.current || !map.style) return
        for (const h of d.hatches) {
          const id = hatchId(h.status, h.color)
          if (map.hasImage(id)) continue
          const { image, ratio } = hatchImage(h.status, h.color)
          map.addImage(id, image, { pixelRatio: ratio })
        }
        const set = (src: string, data: FeatureCollection) => (map.getSource(src) as { setData?: (d: FeatureCollection) => void } | undefined)?.setData?.(data)
        set(SRC.zones, d.zones)
        set(SRC.fronts, d.fronts)
        set(SRC.arrows, d.arrows)
        set(SRC.heads, d.heads)
        set(SRC.battles, d.battles)
        setVisible(true)
        shownKey.current = key
        // One frame at zero, so the fade-in transition runs from nothing.
        requestAnimationFrame(() => seq === drawSeq.current && setOpacity(1))
      }
      const wait = hadPhase ? Math.max(0, FADE_MS - (Date.now() - started)) : 0
      timer = window.setTimeout(swap, wait)
    })
    return () => window.clearTimeout(timer)
  }, [map, campaignId, phaseId])

  // ---- the selected battle ------------------------------------------------------
  const selBattle = selection?.kind === 'campaign' && selection.id === campaignId && selection.phaseId === phaseId ? (selection.battle ?? -1) : -1
  useEffect(() => {
    if (map.getLayer(LAYER.ring)) map.setFilter(LAYER.ring, ['==', ['get', 'idx'], selBattle])
  }, [map, selBattle, phaseId])

  // ---- Play Campaign: one phase every 3.5 s ---------------------------------------
  useEffect(() => {
    if (!playing || !campaignId) return
    const t = window.setTimeout(() => {
      if (!stepCampaign(1, { fromPlay: true })) campaignPlaying.set(false)
    }, PLAY_STEP_MS)
    return () => window.clearTimeout(t)
  }, [playing, campaignId, phaseId])

  // An open dispatch follows the campaign to its new phase.
  useEffect(() => {
    const { selection: s, onSelect: open } = selRef.current
    const c = findCampaign(campaignId)
    if (!c || !phaseId || s?.kind !== 'campaign' || s.id !== c.id || s.phaseId === phaseId) return
    const phase = findPhase(c, phaseId)!
    const tb = turningBattle(phase)
    open(tb ? { kind: 'campaign', id: c.id, phaseId, battle: tb.index, lng: tb.battle.lon, lat: tb.battle.lat } : { kind: 'campaign', id: c.id, phaseId, lng: phase.focus.center[0], lat: phase.focus.center[1] })
  }, [campaignId, phaseId])

  // ---- camera moves asked for by the controls -------------------------------------
  useEffect(() => {
    if (!camera) return
    map.flyTo({ center: camera.center, zoom: camera.zoom, duration: 2200, curve: 1.4, padding: padRef.current(), essential: true })
  }, [map, camera])

  // ---- taps ---------------------------------------------------------------------
  useEffect(() => {
    const here = () => {
      const c = findCampaign(activeCampaign.get())
      const p = c && findPhase(c, campaignPhase.get())
      return c && p ? { c, p } : null
    }
    const offBattles = registerMapClick([LAYER.battle, LAYER.ring], 3, (f) => {
      const h = here()
      const idx = f.properties?.idx as number | undefined
      const b = h && idx != null ? h.p.keyBattles[idx] : undefined
      if (h && b) onSelect({ kind: 'campaign', id: h.c.id, phaseId: h.p.phaseId, battle: idx, lng: b.lon, lat: b.lat })
    })
    const offLines = registerMapClick([LAYER.arrowHit, LAYER.front, LAYER.frontHalo], 6, (_f, e) => {
      const h = here()
      if (h) onSelect({ kind: 'campaign', id: h.c.id, phaseId: h.p.phaseId, lng: e.lngLat.lng, lat: e.lngLat.lat })
    })
    const offZones = registerMapClick([LAYER.core, LAYER.tint, LAYER.hatch], 8, (f, e) => {
      const h = here()
      const idx = f.properties?.idx as number | undefined
      if (h && idx != null) onSelect({ kind: 'campaign', id: h.c.id, phaseId: h.p.phaseId, zone: idx, lng: e.lngLat.lng, lat: e.lngLat.lat })
    })
    return () => {
      offBattles()
      offLines()
      offZones()
    }
  }, [map, onSelect])

  return null
}
