import type { GeoJSONSource, Map as MLMap } from 'maplibre-gl'
import { useEffect, useState, type ReactNode } from 'react'
import { findNation, nationLabels, nationPolygons, nationTint, NATION_SCOPE_LABEL, type IndigenousNation } from '../data/earth/indigenousNations'
import { RADAR_ANCHOR } from '../lib/basemaps'
import { bordersOn, bordersShown, clipToCoast } from '../lib/historicBorders'
import { useStore } from '../lib/persisted'
import type { Selection } from '../state'
import {
  bundledHomelands,
  cellsFor,
  homelandsAt,
  indigenousOn,
  indigenousStatus,
  NATIVE_LAND_SITE,
  territoriesFor,
  type Homelands,
} from '../utils/indigenousNations'

/**
 * Indigenous Nations & Ancestral Territories on the globe: the bundled nations at
 * once, and Native Land Digital's territories for the view as they arrive. Fills
 * are faint washes of terracotta, ochre and sage with soft dotted edges, so
 * overlapping homelands (the Chickahominy within Tsenacommacah) both stay legible.
 * It draws above Historic Borders, so the two can be read together.
 *
 * Taps go through to the point reading, whose "Indigenous Homelands, Treaties &
 * Languages" card lists every nation at that spot.
 */

const SRC = { curated: 'indig-curated', labels: 'indig-labels', live: 'indig-live' } as const
const L = {
  liveFill: 'indig-live-fill',
  liveLine: 'indig-live-line',
  fill: 'indig-fill',
  line: 'indig-line',
  selected: 'indig-selected',
  regional: 'indig-labels-regional',
  local: 'indig-labels-local',
} as const
const ALL = [L.liveFill, L.liveLine, L.fill, L.line, L.selected, L.regional, L.local]

const SAGE = '#8A9A6B'
const LABEL_FONT = ['Noto Sans Italic']
const EMPTY = { type: 'FeatureCollection' as const, features: [] }
/** Below this zoom Native Land's map is not fetched: the bundled nations stand alone. */
const LIVE_MIN_ZOOM = 3.5

function addLayers(map: MLMap) {
  map.addSource(SRC.live, { type: 'geojson', data: EMPTY, tolerance: 0.5 })
  map.addSource(SRC.curated, { type: 'geojson', data: nationPolygons(), tolerance: 0.3 })
  map.addSource(SRC.labels, { type: 'geojson', data: nationLabels() })
  const add = (layer: object) => map.addLayer(layer as never, map.getLayer(RADAR_ANCHOR) ? RADAR_ANCHOR : undefined)
  // Native Land's territories, fainter, under the curated nations.
  add({
    id: L.liveFill,
    type: 'fill',
    source: SRC.live,
    paint: { 'fill-color': ['coalesce', ['get', 'color'], SAGE], 'fill-opacity': 0.08 },
  })
  add({
    id: L.liveLine,
    type: 'line',
    source: SRC.live,
    layout: { 'line-join': 'round', 'line-cap': 'round' },
    paint: { 'line-color': ['coalesce', ['get', 'color'], SAGE], 'line-width': ['interpolate', ['linear'], ['zoom'], 3, 0.6, 8, 1.2], 'line-opacity': 0.55, 'line-dasharray': [2, 2] },
  })
  add({
    id: L.fill,
    type: 'fill',
    source: SRC.curated,
    paint: { 'fill-color': ['get', 'tint'], 'fill-opacity': 0.14 },
  })
  // Feathered, dotted perimeters: homelands, not colonial borders.
  add({
    id: L.line,
    type: 'line',
    source: SRC.curated,
    layout: { 'line-join': 'round', 'line-cap': 'round' },
    paint: {
      'line-color': ['get', 'tint'],
      'line-width': ['interpolate', ['linear'], ['zoom'], 2, 0.8, 7, 1.6, 10, 2.2],
      'line-blur': 0.6,
      'line-opacity': 0.9,
      'line-dasharray': [2, 2],
    },
  })
  add({
    id: L.selected,
    type: 'line',
    source: SRC.curated,
    filter: ['==', ['get', 'id'], ''],
    layout: { 'line-join': 'round' },
    paint: { 'line-color': ['get', 'tint'], 'line-width': ['interpolate', ['linear'], ['zoom'], 2, 2.4, 8, 4], 'line-blur': 2, 'line-opacity': 0.85 },
  })
  const label = (id: string, filter: unknown, minzoom: number, size: [number, number]) =>
    add({
      id,
      type: 'symbol',
      source: SRC.labels,
      minzoom,
      filter,
      layout: {
        'text-field': ['get', 'name'],
        'text-font': LABEL_FONT,
        'text-size': ['interpolate', ['linear'], ['zoom'], minzoom, size[0], minzoom + 4, size[1]],
        'text-letter-spacing': 0.06,
        'text-max-width': 9,
        'text-padding': 6,
        'text-allow-overlap': false,
        'symbol-sort-key': ['get', 'rank'],
      },
      paint: { 'text-color': '#EAD7A4', 'text-halo-color': 'rgba(8, 14, 24, 0.8)', 'text-halo-width': 1.4, 'text-opacity': 0.92 },
    })
  // Nations and confederacies at regional zoom; tribal nations once the rivers are in view.
  label(L.regional, ['!=', ['get', 'scope'], 'local'], 4.5, [11, 14])
  label(L.local, ['==', ['get', 'scope'], 'local'], 7.5, [11, 13])
}

/** Puts the layer back on top of Historic Borders (whose slots are added later, beneath the radar anchor). */
function raise(map: MLMap) {
  const before = map.getLayer(RADAR_ANCHOR) ? RADAR_ANCHOR : undefined
  for (const id of ALL) if (map.getLayer(id)) map.moveLayer(id, before)
}

export function IndigenousNationsLayer({ map, selection }: { map: MLMap; selection: Selection | null }) {
  const on = useStore(indigenousOn)
  const borders = useStore(bordersOn)
  const shown = useStore(bordersShown)
  const selectedId = selection?.kind === 'nation' ? selection.id : ''

  // Add once; show and hide after that.
  useEffect(() => {
    if (!on) {
      for (const id of ALL) if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', 'none')
      indigenousStatus.set('idle')
      return
    }
    if (!map.getLayer(L.fill)) {
      addLayers(map)
      // Coastlines: the hand-drawn outlines clipped to the land and softened, in the borders worker.
      void clipToCoast(nationPolygons().features, true).then((fills) => {
        const src = map.getSource(SRC.curated) as GeoJSONSource | undefined
        if (fills && fills.length && src) src.setData({ type: 'FeatureCollection', features: fills })
      })
    }
    for (const id of ALL) if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', 'visible')
    raise(map)
    if (indigenousStatus.get() === 'idle') indigenousStatus.set('bundled')
  }, [map, on])

  // Historic Borders draws a new era: stay above it.
  useEffect(() => {
    if (on) raise(map)
  }, [map, on, borders, shown])

  useEffect(() => {
    if (map.getLayer(L.selected)) map.setFilter(L.selected, ['==', ['get', 'id'], selectedId])
  }, [map, selectedId, on])

  // Native Land's territories for the view, a 10° cell at a time, each asked once a visit.
  useEffect(() => {
    if (!on) return
    let gen = 0
    const update = () => {
      const my = ++gen
      if (map.getZoom() < LIVE_MIN_ZOOM) return
      const b = map.getBounds()
      const cells = cellsFor({ west: b.getWest(), south: b.getSouth(), east: b.getEast(), north: b.getNorth() })
      if (!cells.length) return
      if (indigenousStatus.get() !== 'live') indigenousStatus.set('loading')
      void territoriesFor(cells).then((list) => {
        if (my !== gen || !indigenousOn.get()) return
        if (!list) return indigenousStatus.set('bundled')
        const src = map.getSource(SRC.live) as GeoJSONSource | undefined
        src?.setData({ type: 'FeatureCollection', features: list })
        indigenousStatus.set('live')
      })
    }
    update()
    map.on('moveend', update)
    return () => {
      gen++
      map.off('moveend', update)
    }
  }, [map, on])

  return null
}

/* ------------------------------------------------------------ reading: the card at any spot */

const pillClass =
  'kl-focus inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3 font-serif text-[0.88rem] leading-tight text-ink transition-colors hover:bg-accent-soft'

/**
 * "Indigenous Homelands, Treaties & Languages": every nation whose homeland holds
 * the spot (local nations first, confederacies after), the treaties and language
 * families Native Land maps there, and a link to Native Land Digital.
 */
export function IndigenousHomelandsCard({ lat, lon, onSelect }: { lat: number; lon: number; onSelect: (s: Selection) => void }) {
  const key = `${lat.toFixed(4)},${lon.toFixed(4)}`
  const [state, setState] = useState<{ key: string; h: Homelands; done: boolean }>(() => ({ key, h: bundledHomelands(lat, lon), done: false }))
  const current = state.key === key ? state : { key, h: bundledHomelands(lat, lon), done: false }

  useEffect(() => {
    const ctrl = new AbortController()
    homelandsAt(lat, lon, ctrl.signal)
      .then((h) => setState({ key, h, done: true }))
      .catch(() => {
        if (!ctrl.signal.aborted) setState({ key, h: bundledHomelands(lat, lon), done: true })
      })
    return () => ctrl.abort()
  }, [lat, lon, key])

  const { h, done } = current
  if (!h.nations.length && !h.treaties.length && !(h.source !== 'bundled' && h.languages.length)) {
    // Nothing mapped here (open sea, or beyond the bundled nations while offline).
    return null
  }
  const open = (n: IndigenousNation) => onSelect({ kind: 'nation', id: n.id, lng: n.center[0], lat: n.center[1] })
  return (
    <section aria-label="Indigenous homelands, treaties and languages" className="flex flex-col gap-3 rounded-2xl border border-line px-4 py-4" data-indigenous-homelands>
      <span className="kl-eyebrow">Indigenous Homelands, Treaties &amp; Languages</span>
      {h.nations.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label="Indigenous nations whose homeland includes this spot">
          {h.nations.map((p) => (
            <li key={p.nation?.id ?? p.name}>
              {p.nation ? (
                <button type="button" className={pillClass} style={{ borderColor: `${nationTint(p.nation)}aa` }} onClick={() => open(p.nation!)} title={`Open the ${p.nation.name} profile`}>
                  <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full" style={{ background: nationTint(p.nation) }} />
                  {p.nation.name}
                </button>
              ) : p.url ? (
                <a href={p.url} target="_blank" rel="noopener noreferrer" className={`${pillClass} border-line`} title="Open on Native Land Digital">
                  {p.name} <span aria-hidden="true" className="text-faint">↗</span>
                </a>
              ) : (
                <span className={`${pillClass} border-line`}>{p.name}</span>
              )}
            </li>
          ))}
        </ul>
      )}
      {h.treaties.length > 0 && (
        <div className="flex flex-col gap-1">
          <span className="kl-eyebrow">Treaties</span>
          <ul className="flex flex-col gap-0.5">
            {h.treaties.slice(0, 8).map((t) => (
              <li key={t.name} className="font-serif text-[0.95rem] italic leading-snug text-ink">
                {t.url ? (
                  <a href={t.url} target="_blank" rel="noopener noreferrer" className="kl-focus underline decoration-hairline underline-offset-2 hover:decoration-accent">
                    {t.name}
                  </a>
                ) : (
                  t.name
                )}
                {t.year && !t.name.includes(t.year) ? <span className="not-italic text-muted">, {t.year}</span> : null}
              </li>
            ))}
          </ul>
        </div>
      )}
      {h.languages.length > 0 && (
        <div className="flex flex-col gap-1">
          <span className="kl-eyebrow">Languages &amp; language families</span>
          <p className="font-serif text-[0.95rem] italic leading-snug text-ink">
            {h.languages.map((l, i) => (
              <span key={l.name}>
                {i > 0 && ' · '}
                {l.url ? (
                  <a href={l.url} target="_blank" rel="noopener noreferrer" className="kl-focus underline decoration-hairline underline-offset-2 hover:decoration-accent">
                    {l.name}
                  </a>
                ) : (
                  l.name
                )}
              </span>
            ))}
          </p>
        </div>
      )}
      <p className="font-mono text-[0.6rem] leading-relaxed text-faint">
        {!done
          ? 'Asking Native Land Digital… '
          : h.source === 'bundled'
            ? 'From the atlas’s own nations; Native Land Digital could not be reached just now. '
            : 'Territories, treaties and languages from '}
        {done && h.source !== 'bundled' && (
          <a href={NATIVE_LAND_SITE} target="_blank" rel="noopener noreferrer" className="kl-focus underline underline-offset-2">
            Native Land Digital (native-land.ca)
          </a>
        )}
        {done && h.source === 'bundled' && (
          <a href={NATIVE_LAND_SITE} target="_blank" rel="noopener noreferrer" className="kl-focus underline underline-offset-2">
            native-land.ca
          </a>
        )}
        {done && '. Homelands overlapped and moved; this is a guide, not a legal boundary.'}
      </p>
    </section>
  )
}

/* ------------------------------------------------------------ reading: a nation's profile */

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-1.5">
      <span className="kl-eyebrow">{title}</span>
      {children}
    </section>
  )
}

/** A nation's full profile: governance, lifeways, treaties and modern recognition. */
export function NationReading({ id, onSelect }: { id: string; onSelect: (s: Selection) => void }) {
  const n = findNation(id)
  const on = useStore(indigenousOn)
  if (!n) return <p className="font-serif italic text-muted">This nation is not in the atlas.</p>
  const tint = nationTint(n)
  const wiki = n.wiki ? `https://en.wikipedia.org/wiki/${encodeURIComponent(n.wiki.replace(/ /g, '_'))}` : null
  return (
    <article className="flex flex-col gap-6 pb-6" data-nation={n.id}>
      <header className="flex flex-col gap-2">
        <span className="kl-eyebrow">Indigenous Nation · {NATION_SCOPE_LABEL[n.scope]}</span>
        <h2 className="font-display text-[2.1rem] font-bold leading-[1.05] text-ink">{n.name}</h2>
        <div className="flex flex-wrap gap-1.5">
          <span className="kl-badge" style={{ borderColor: `${tint}aa` }}>
            {n.languageFamily}
          </span>
          {n.language && <span className="kl-badge">{n.language}</span>}
        </div>
        <p className="font-serif text-[1.05rem] leading-relaxed text-muted">{n.lede}</p>
      </header>
      {!on && (
        <button type="button" onClick={() => indigenousOn.set(true)} className="kl-focus min-h-[44px] self-start rounded-full border border-accent px-4 font-mono text-[0.66rem] uppercase tracking-[0.1em] text-ink hover:bg-accent-soft">
          Show Indigenous homelands on the globe
        </button>
      )}
      <Block title="Homeland">
        <p className="font-serif text-[1rem] leading-relaxed text-ink">{n.homeland}</p>
      </Block>
      <Block title="Governance">
        <p className="font-serif text-[1rem] leading-relaxed text-ink">{n.governance}</p>
      </Block>
      <Block title="Lifeways">
        <p className="font-serif text-[1rem] leading-relaxed text-ink">{n.lifeways}</p>
      </Block>
      {n.treaties.length > 0 && (
        <Block title="Treaties & turning points">
          <ol className="flex flex-col gap-2.5 border-l border-line pl-3">
            {n.treaties.map((t) => (
              <li key={`${t.year}-${t.name}`} className="flex flex-col gap-0.5">
                <span className="flex items-baseline gap-2">
                  <span className="shrink-0 font-mono text-[0.72rem] tabular-nums text-accent">{t.year}</span>
                  <span className="font-serif text-[1rem] font-semibold text-ink">{t.name}</span>
                </span>
                <span className="font-serif text-[0.92rem] leading-snug text-muted">{t.note}</span>
              </li>
            ))}
          </ol>
        </Block>
      )}
      {n.recognition.length > 0 && (
        <Block title="Recognition today">
          <ol className="flex flex-col gap-1.5">
            {n.recognition.map((r) => (
              <li key={`${r.year}-${r.status}`} className="flex items-baseline gap-2">
                <span className="shrink-0 font-mono text-[0.72rem] tabular-nums text-accent">{r.year}</span>
                <span className="font-serif text-[0.95rem] leading-snug text-ink">{r.status}</span>
              </li>
            ))}
          </ol>
        </Block>
      )}
      <IndigenousHomelandsCard lat={n.center[1]} lon={n.center[0]} onSelect={onSelect} />
      <p className="font-mono text-[0.62rem] leading-relaxed text-faint">
        The outline on the globe is generalised by hand from published homeland, reservation and treaty maps. Homelands overlapped and changed; it is not a legal boundary.
        {wiki && (
          <>
            {' '}
            <a href={wiki} target="_blank" rel="noopener noreferrer" className="kl-focus underline underline-offset-2">
              Read more on Wikipedia
            </a>
            .
          </>
        )}
      </p>
    </article>
  )
}
