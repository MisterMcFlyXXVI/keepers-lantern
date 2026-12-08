import type { FilterSpecification, Map as MLMap } from 'maplibre-gl'
import { useEffect, useRef } from 'react'
import {
  inWonderFilter,
  WONDER_CERTAINTY_LABEL,
  WONDERS,
  type Wonder,
  type WonderCertainty,
} from '../data/places/wonders'
import { eraOn, eraYear, inEra } from '../lib/historicEra'
import { useStore } from '../lib/persisted'
import { WONDER_LAYER as LAYER, wonderAt, wonderFilter } from '../lib/wonders'
import { registerMapClick } from '../lib/mapClick'
import type { Selection } from '../state'
import { addAtlasLayer } from '../lib/basemaps'

/**
 * World Wonders & Monuments on the globe: antique-brass markers whose drawing
 * says how sure the map is of the site.
 *
 * - `exact`: a crisp, solid brass medallion (a pyramid for the ancient seven,
 *   an arch for the rest).
 * - `destroyed-known`: the same emblem in outline, inside a dashed brass ring.
 * - `estimated-zone`: a dotted ring, and every candidate zone drawn as a
 *   GeoJSON polygon with a dotted brass border and a diagonal cross-hatch made
 *   on an offscreen canvas, labelled in italic "Est. Location — Uncertain Bounds".
 *
 * A tap on a marker or anywhere inside a zone opens the wonder's reading. The
 * layer follows its Explore & Layers switch, the sub-pill filter and the
 * Historic Era Slider; a wonder reached by search or Surprise Me while hidden
 * still shows for as long as it is open.
 */

const BRASS = '#C8A252'
const SEPIA = '#8B5A2B'
const GROUND = '#0B131E'

const SRC = { zones: 'wonders-zones', zoneLabels: 'wonders-zone-labels', pins: 'wonders-pins' } as const
/** Zone labels come in three layers, by how far in the zone needs zooming to be read. */
const LABEL_ZOOMS = [3.5, 6.5, 10] as const
const labelLayer = (z: number) => `wonders-zone-label-${z}`
const ALL_LAYERS = [LAYER.fill, LAYER.casing, LAYER.line, ...LABEL_ZOOMS.map(labelLayer), LAYER.selected, LAYER.pin, LAYER.name]
const HATCH = 'wonders-hatch'

/* ------------------------------------------------------------ artwork */

type Shape = 'pyramid' | 'arch' | 'tablets' | 'sun'
const SHAPES: Shape[] = ['pyramid', 'arch', 'tablets', 'sun']
const shapeOf = (w: Wonder): Shape =>
  w.category === 'ancient-wonder' ? 'pyramid' : w.category === 'biblical-speculated' ? 'tablets' : w.category === 'sky-monument' ? 'sun' : 'arch'
const iconId = (c: WonderCertainty, s: Shape) => `wonders-${c}-${s}`

/** The emblem on a 32-unit grid: filled for a standing site, outline for a lost one. */
function emblem(shape: Shape, solid: boolean) {
  const fill = solid ? BRASS : 'none'
  const ink = solid ? GROUND : BRASS
  if (shape === 'tablets')
    return `<path d="M8.4 23.2V12.4a3.6 3.6 0 0 1 7.2 0v10.8zM16.4 23.2V12.4a3.6 3.6 0 0 1 7.2 0v10.8z" fill="${fill}" stroke="${BRASS}" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M10.2 14.6h3.6M10.2 17.4h3.6M10.2 20.2h3.6M18.2 14.6h3.6M18.2 17.4h3.6M18.2 20.2h3.6" stroke="${ink}" stroke-width=".9" opacity=".8"/>
      <path d="M6.4 24h19.2" stroke="${BRASS}" stroke-width="1.4" stroke-linecap="round"/>`
  if (shape === 'sun')
    return `<path d="M7.4 22.4a8.6 8.6 0 0 1 17.2 0z" fill="${fill}" stroke="${BRASS}" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M16 8.6v3M9.2 11.4l2.1 2.1M22.8 11.4l-2.1 2.1M5.8 17.6h2.6M23.6 17.6h2.6" stroke="${BRASS}" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M16 22.4 12.6 16.2M16 22.4l3.4-6.2" stroke="${ink}" stroke-width=".9" opacity=".8"/>
      <path d="M6.4 24h19.2" stroke="${BRASS}" stroke-width="1.4" stroke-linecap="round"/>`
  if (shape === 'pyramid')
    return `<path d="M16 8.2 24.6 22.6H7.4z" fill="${fill}" stroke="${BRASS}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M11.2 16.4h9.6M13.6 12.3h4.8M9 20.5h14" stroke="${ink}" stroke-width=".9" opacity=".8"/>
      <path d="M6.2 23.6h19.6" stroke="${BRASS}" stroke-width="1.4" stroke-linecap="round"/>`
  return `<path d="M8.6 23.2V14.6a7.4 7.4 0 0 1 14.8 0v8.6h-3.6v-8.2a3.8 3.8 0 0 0-7.6 0v8.2z" fill="${fill}" stroke="${BRASS}" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M7.4 9.6h17.2" stroke="${BRASS}" stroke-width="1.2" stroke-linecap="round" opacity=".85"/>
      <path d="M6.4 24h19.2" stroke="${BRASS}" stroke-width="1.4" stroke-linecap="round"/>
      ${solid ? `<path d="M16 7.4v2.2" stroke="${ink}" stroke-width=".9"/>` : ''}`
}

function iconSvg(c: WonderCertainty, s: Shape) {
  const ring =
    c === 'exact'
      ? `<circle cx="16" cy="16" r="14.6" fill="${GROUND}" fill-opacity=".92" stroke="${BRASS}" stroke-width="1.8"/>
         <circle cx="16" cy="16" r="12.5" fill="none" stroke="${BRASS}" stroke-width=".6" opacity=".6"/>`
      : c === 'destroyed-known'
        ? `<circle cx="16" cy="16" r="12.4" fill="${GROUND}" fill-opacity=".85"/>
           <circle cx="16" cy="16" r="14.6" fill="none" stroke="${BRASS}" stroke-width="1.7" stroke-dasharray="3.4 2.3"/>`
        : `<circle cx="16" cy="16" r="12.4" fill="${GROUND}" fill-opacity=".72"/>
           <circle cx="16" cy="16" r="14.6" fill="none" stroke="${BRASS}" stroke-width="1.8" stroke-linecap="round" stroke-dasharray=".1 3.1"/>`
  const body = c === 'exact' ? emblem(s, true) : `<g opacity="${c === 'destroyed-known' ? 0.95 : 0.75}">${emblem(s, false)}</g>`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 32 32">${ring}${body}</svg>`
}

async function addIcons(map: MLMap) {
  const certainties: WonderCertainty[] = ['exact', 'destroyed-known', 'estimated-zone']
  await Promise.all(
    certainties.flatMap((c) =>
      SHAPES.map(async (s) => {
        const id = iconId(c, s)
        if (map.hasImage(id)) return
        const img = new Image(64, 64)
        img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(iconSvg(c, s))}`
        await img.decode()
        if (!map.hasImage(id)) map.addImage(id, img, { pixelRatio: 2 })
      }),
    ),
  )
}

/** The diagonal cross-hatch, drawn once on an offscreen canvas in brass-and-sepia ink at about 22%. */
function hatchPattern() {
  const ratio = 2
  const size = 14 * ratio
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const g = c.getContext('2d')!
  g.lineCap = 'square'
  const stroke = (color: string, width: number, alpha: number, dir: 1 | -1) => {
    g.globalAlpha = alpha
    g.strokeStyle = color
    g.lineWidth = width * ratio
    g.beginPath()
    // Three strokes per direction so the lines run on seamlessly into the next tile.
    for (const o of [-size, 0, size]) {
      if (dir === 1) {
        g.moveTo(o, size)
        g.lineTo(o + size, 0)
      } else {
        g.moveTo(o, 0)
        g.lineTo(o + size, size)
      }
    }
    g.stroke()
  }
  stroke(BRASS, 1.1, 0.24, 1)
  stroke(SEPIA, 0.9, 0.2, -1)
  return { image: g.getImageData(0, 0, size, size), ratio }
}

/** A text image (the style carries no glyph fonts): one or two italic lines in brass ink. */
function textImage(lines: [string, string?], small = false) {
  const ratio = 2
  const big = `italic 600 ${(small ? 10.5 : 11.5) * ratio}px Georgia, 'Times New Roman', serif`
  const sub = `italic ${9.5 * ratio}px Georgia, 'Times New Roman', serif`
  const c = document.createElement('canvas')
  const g = c.getContext('2d')!
  g.font = big
  let w = g.measureText(lines[0]).width
  if (lines[1]) {
    g.font = sub
    w = Math.max(w, g.measureText(lines[1]).width)
  }
  const width = Math.ceil(w) + 10 * ratio
  const height = (lines[1] ? 30 : 17) * ratio
  c.width = width
  c.height = height
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.lineJoin = 'round'
  const draw = (text: string, font: string, y: number, color: string) => {
    g.font = font
    g.lineWidth = 3 * ratio
    g.strokeStyle = 'rgba(8, 14, 24, 0.78)'
    g.strokeText(text, width / 2, y)
    g.fillStyle = color
    g.fillText(text, width / 2, y)
  }
  draw(lines[0], big, (lines[1] ? 9 : 8.5) * ratio, '#EAD7A4')
  if (lines[1]) draw(lines[1], sub, 22 * ratio, BRASS)
  return { image: g.getImageData(0, 0, width, height), ratio }
}

/* ------------------------------------------------------------ data */

function ringCentre(ring: [number, number][]): [number, number] {
  const pts = ring.slice(0, -1)
  const lon = pts.reduce((a, p) => a + p[0], 0) / pts.length
  const lat = pts.reduce((a, p) => a + p[1], 0) / pts.length
  return [lon, lat]
}

/** The smallest of the label zooms at which a zone of this span is big enough to label. */
function labelZoom(ring: [number, number][]): number {
  const lons = ring.map((p) => p[0])
  const lats = ring.map((p) => p[1])
  const span = Math.max(Math.max(...lons) - Math.min(...lons), Math.max(...lats) - Math.min(...lats))
  return span > 1.5 ? LABEL_ZOOMS[0] : span > 0.06 ? LABEL_ZOOMS[1] : LABEL_ZOOMS[2]
}

const zoneLabelId = (w: Wonder, i: number) => `wonders-zl-${w.id}-${i}`
const nameId = (w: Wonder) => `wonders-n-${w.id}`

function zones(): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: WONDERS.flatMap((w) =>
      (w.uncertaintyPolygons ?? []).map((p) => ({
        type: 'Feature' as const,
        properties: { id: w.id, label: p.label },
        geometry: { type: 'Polygon' as const, coordinates: p.coordinates },
      })),
    ),
  }
}

function zoneLabels(): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: WONDERS.flatMap((w) =>
      (w.uncertaintyPolygons ?? []).map((p, i) => ({
        type: 'Feature' as const,
        properties: { id: w.id, img: zoneLabelId(w, i), lz: labelZoom(p.coordinates[0]) },
        geometry: { type: 'Point' as const, coordinates: ringCentre(p.coordinates[0]) },
      })),
    ),
  }
}

function pins(): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: WONDERS.map((w, i) => ({
      type: 'Feature' as const,
      properties: { id: w.id, icon: iconId(w.certainty, shapeOf(w)), name: nameId(w), rank: w.category === 'ancient-wonder' ? i : 100 + i },
      geometry: { type: 'Point' as const, coordinates: [w.lon, w.lat] },
    })),
  }
}

/* ------------------------------------------------------------ the layer */

interface Props {
  map: MLMap
  /** World Wonders & Monuments: the ancient, modern and lost wonders, under the sub-pill. */
  on: boolean
  /** Speculated Biblical & Ancient Sites. */
  biblicalOn: boolean
  /** Archaeoastronomy & Sky Monuments. */
  skyOn: boolean
  /** Lost cities & caravan oases (category lost-city). */
  lostCitiesOn: boolean
  /** Norse & Viking sites (category norse-site). */
  norseOn: boolean
  selection: Selection | null
  onSelect: (s: Selection) => void
}

export function WondersLayer({ map, on, biblicalOn, skyOn, lostCitiesOn, norseOn, selection, onSelect }: Props) {
  const filter = useStore(wonderFilter)
  const era = useStore(eraOn)
  const year = useStore(eraYear)
  const ready = useRef(false)
  const apply = useRef<() => void>(() => {})
  const selectedId = selection?.kind === 'maritime' && WONDERS.some((w) => w.id === selection.id) ? selection.id : null

  // ---- sources, artwork and layers, once per map ------------------------------
  useEffect(() => {
    let disposed = false
    if (!map.hasImage(HATCH)) {
      const { image, ratio } = hatchPattern()
      map.addImage(HATCH, image, { pixelRatio: ratio })
    }
    for (const w of WONDERS) {
      if (!map.hasImage(nameId(w))) {
        const { image, ratio } = textImage([w.name], true)
        map.addImage(nameId(w), image, { pixelRatio: ratio })
      }
      ;(w.uncertaintyPolygons ?? []).forEach((p, i) => {
        if (map.hasImage(zoneLabelId(w, i))) return
        const { image, ratio } = textImage([p.label, 'Est. Location — Uncertain Bounds'])
        map.addImage(zoneLabelId(w, i), image, { pixelRatio: ratio })
      })
    }
    map.addSource(SRC.zones, { type: 'geojson', data: zones() })
    map.addSource(SRC.zoneLabels, { type: 'geojson', data: zoneLabels() })
    map.addSource(SRC.pins, { type: 'geojson', data: pins() })

    addAtlasLayer(map, { id: LAYER.fill, type: 'fill', source: SRC.zones, paint: { 'fill-pattern': HATCH, 'fill-opacity': 1, 'fill-antialias': false } })
    addAtlasLayer(map, {
      id: LAYER.casing,
      type: 'line',
      source: SRC.zones,
      layout: { 'line-join': 'round' },
      paint: { 'line-color': 'rgba(8, 14, 24, 0.55)', 'line-width': ['interpolate', ['linear'], ['zoom'], 2, 2.4, 10, 4] },
    })
    addAtlasLayer(map, {
      id: LAYER.line,
      type: 'line',
      source: SRC.zones,
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: {
        'line-color': BRASS,
        'line-width': ['interpolate', ['linear'], ['zoom'], 2, 1.3, 10, 2.2],
        'line-dasharray': [1.5, 2.5],
      },
    })
    for (const z of LABEL_ZOOMS)
      addAtlasLayer(map, {
        id: labelLayer(z),
        type: 'symbol',
        source: SRC.zoneLabels,
        minzoom: z,
        filter: ['==', ['get', 'lz'], z],
        layout: { 'icon-image': ['get', 'img'], 'icon-allow-overlap': false, 'icon-ignore-placement': false, 'icon-padding': 2 },
        paint: { 'icon-opacity': ['interpolate', ['linear'], ['zoom'], z, 0, z + 0.4, 0.95] },
      })
    addAtlasLayer(map, {
      id: LAYER.selected,
      type: 'circle',
      source: SRC.pins,
      filter: ['==', ['get', 'id'], ''],
      paint: {
        'circle-radius': 18,
        'circle-color': 'rgba(0,0,0,0)',
        'circle-stroke-color': '#E9C46A',
        'circle-stroke-width': 2,
        'circle-pitch-alignment': 'map',
      },
    })

    void addIcons(map).then(() => {
      if (disposed || map.getLayer(LAYER.pin)) return
      addAtlasLayer(map, {
        id: LAYER.pin,
        type: 'symbol',
        source: SRC.pins,
        layout: {
          'icon-image': ['get', 'icon'],
          'icon-size': ['interpolate', ['linear'], ['zoom'], 1, 0.5, 4, 0.66, 8, 0.85, 12, 1],
          'icon-allow-overlap': true,
          'symbol-sort-key': ['get', 'rank'],
        },
      })
      addAtlasLayer(map, {
        id: LAYER.name,
        type: 'symbol',
        source: SRC.pins,
        minzoom: 3.5,
        layout: {
          'icon-image': ['get', 'name'],
          'icon-anchor': 'left',
          'icon-offset': [15, 0],
          'icon-allow-overlap': false,
          'icon-padding': 2,
          'symbol-sort-key': ['get', 'rank'],
        },
        paint: { 'icon-opacity': ['interpolate', ['linear'], ['zoom'], 3.5, 0, 4, 0.95] },
      })
      ready.current = true
      apply.current()
    })

    return () => {
      disposed = true
      ready.current = false
      if (!map.style) return
      for (const id of ALL_LAYERS) if (map.getLayer(id)) map.removeLayer(id)
      for (const id of Object.values(SRC)) if (map.getSource(id)) map.removeSource(id)
    }
  }, [map])

  // ---- what shows: the switch, the sub-pill, the Era Slider, and what is open -----
  useEffect(() => {
    apply.current = () => {
      const shown = (w: Wonder) =>
        (w.category === 'biblical-speculated' ? biblicalOn : w.category === 'sky-monument' ? skyOn : w.category === 'lost-city' ? lostCitiesOn : w.category === 'norse-site' ? norseOn : on && inWonderFilter(w, filter)) && inEra(w.built, era, year)
      const ids = WONDERS.filter((w) => w.id === selectedId || shown(w)).map((w) => w.id)
      const show: FilterSpecification = ['in', ['get', 'id'], ['literal', ids]]
      for (const id of ALL_LAYERS) {
        if (!map.getLayer(id)) continue
        if (id === LAYER.selected) map.setFilter(id, ['==', ['get', 'id'], selectedId ?? ''])
        else if (id.startsWith('wonders-zone-label-')) map.setFilter(id, ['all', ['==', ['get', 'lz'], Number(id.split('-').pop())], show])
        else map.setFilter(id, show)
      }
    }
    apply.current()
  }, [map, on, biblicalOn, skyOn, lostCitiesOn, norseOn, filter, era, year, selectedId])

  // ---- a tap on a marker or inside a zone opens the reading ------------------------
  useEffect(() => {
    let pointing = false
    const move = (e: { point: { x: number; y: number } }) => {
      if (!ready.current) return
      const over = !!wonderAt(map, e.point)
      if (over === pointing) return
      pointing = over
      map.getCanvas().style.cursor = over ? 'pointer' : ''
    }
    // Clicks come through Globe's single hit pass (lib/mapClick).
    const unregister = registerMapClick([LAYER.pin, LAYER.fill], 3, (f) => {
      const id = f.properties?.id as string | undefined
      if (id) onSelect({ kind: 'maritime', id })
    })
    map.on('mousemove', move)
    return () => {
      unregister()
      map.off('mousemove', move)
      if (pointing) map.getCanvas().style.cursor = ''
    }
  }, [map, onSelect])

  return null
}

/* ------------------------------------------------------------ reading badge */

const BADGE_WHY: Record<WonderCertainty, string> = {
  exact: 'Drawn solid: the monument stands or its footprint is excavated.',
  'destroyed-known': 'Drawn with a dashed ring: the wonder is gone, but where it stood is known.',
  'estimated-zone': 'Drawn dotted and cross-hatched: no remains are identified, so the map shows the zone scholars search, not a point.',
}

function CertaintySwatch({ c }: { c: WonderCertainty }) {
  return (
    <svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true" className="shrink-0">
      <defs>
        <pattern id="kl-wonder-hatch" width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 5 5 0M-1 1 1 -1M4 6 6 4" stroke={BRASS} strokeWidth=".7" opacity=".55" />
          <path d="M0 0 5 5" stroke={SEPIA} strokeWidth=".6" opacity=".5" />
        </pattern>
      </defs>
      {c === 'exact' && <circle cx="14" cy="14" r="11" fill={BRASS} stroke={BRASS} strokeWidth="1.6" />}
      {c === 'destroyed-known' && <circle cx="14" cy="14" r="11" fill="none" stroke={BRASS} strokeWidth="1.8" strokeDasharray="3.4 2.4" />}
      {c === 'estimated-zone' && (
        <rect x="3" y="3" width="22" height="22" rx="5" fill="url(#kl-wonder-hatch)" stroke={BRASS} strokeWidth="1.6" strokeLinecap="round" strokeDasharray=".1 3.2" />
      )}
    </svg>
  )
}

/** The Cartographic Certainty badge at the head of a wonder's reading. */
export function WonderCertaintyBadge({ wonder }: { wonder: Wonder }) {
  const zones = wonder.uncertaintyPolygons ?? []
  return (
    <section
      aria-label="Cartographic Certainty"
      data-wonder-certainty={wonder.certainty}
      className="kl-parchment flex flex-col gap-2 rounded-lg px-3.5 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_1px_3px_rgba(0,0,0,0.25)]"
    >
      <div className="flex items-center gap-3">
        <CertaintySwatch c={wonder.certainty} />
        <div className="flex min-w-0 flex-col">
          <span className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-[#6b4a22]">Cartographic Certainty</span>
          <span className="font-serif text-[1.02rem] font-semibold leading-snug text-[#3b2a16]">{WONDER_CERTAINTY_LABEL[wonder.certainty]}</span>
        </div>
      </div>
      <p className="font-serif text-[0.95rem] leading-snug text-[#3b2a16]">{wonder.certaintyNote}</p>
      <p className="font-serif text-[0.85rem] italic leading-snug text-[#5a4122]">{BADGE_WHY[wonder.certainty]}</p>
      {zones.length > 0 && (
        <ul className="flex flex-col gap-1 border-t border-[#8a6a3a]/40 pt-1.5">
          {zones.map((z) => (
            <li key={z.label} className="flex items-center gap-2 font-serif text-[0.85rem] italic text-[#5a4122]">
              <span aria-hidden="true" className="inline-block w-5 border-t-2 border-dotted" style={{ borderColor: BRASS }} />
              {z.label}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

/** The Speculated Biblical & Textual Site callout: the text, each candidate, and why several zones are drawn. */
export function BiblicalSiteCallout({ wonder }: { wonder: Wonder }) {
  const zones = wonder.uncertaintyPolygons ?? []
  const why =
    zones.length > 1
      ? `The text does not fix one place, and scholars and traditions read it differently, so the globe draws ${zones.length} dotted, hatched zones, one for each serious candidate, rather than a single pin.`
      : zones.length === 1
        ? 'The text gives no surveyable position, so the globe draws one dotted, hatched zone where the tradition sets it, rather than a pin.'
        : 'Here the ground itself is excavated and certain; the open question is how the site relates to the text.'
  return (
    <section aria-label="Speculated Biblical & Textual Site" data-biblical-callout className="flex flex-col gap-2.5 rounded-lg border px-3.5 py-3" style={{ borderColor: `${BRASS}80`, background: 'rgba(200, 162, 82, 0.07)' }}>
      <div className="flex flex-wrap gap-1.5">
        <span className="rounded-full border px-2.5 py-0.5 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-accent" style={{ borderColor: BRASS }}>
          Speculated Biblical Site
        </span>
        <span className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-muted">Archaeological &amp; Textual Tradition</span>
      </div>
      <h3 className="font-display text-[1.15rem] font-semibold leading-tight text-ink">Speculated Biblical &amp; Textual Site</h3>
      {wonder.tradition && (
        <>
          <p className="font-mono text-[0.68rem] text-faint">Text: {wonder.tradition.source}</p>
          <p className="font-serif text-[0.98rem] leading-snug text-ink">{wonder.tradition.summary}</p>
        </>
      )}
      {zones.length > 0 && (
        <ol className="flex flex-col gap-2">
          {zones.map((z, i) => (
            <li key={z.label} className="flex gap-2.5 rounded-md border border-hairline px-2.5 py-2">
              <span aria-hidden="true" className="mt-0.5 font-mono text-[0.7rem] text-accent">
                {i + 1}.
              </span>
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="font-serif text-[0.95rem] font-semibold leading-tight text-ink">{z.label}</span>
                {z.note && <span className="font-serif text-[0.88rem] leading-snug text-muted">{z.note}</span>}
              </span>
            </li>
          ))}
        </ol>
      )}
      <p className="font-serif text-[0.88rem] italic leading-snug text-muted">{why}</p>
    </section>
  )
}
