import { Marker, type GeoJSONSource, type Map as MLMap } from 'maplibre-gl'
import { useEffect, useMemo, useRef, type CSSProperties } from 'react'
import {
  FATHOMS_PER_NM,
  NM_PER_LEAGUE,
  PASSAGE_SHIPS,
  dividers,
  finalBearing,
  greatCircleNm,
  greatCirclePath,
  initialBearing,
  passageTime,
  toggleDividers,
  type DividerPoint,
} from '../lib/dividers'
import { compassPoint, formatDM } from '../lib/format'
import { useStore } from '../lib/persisted'
import { CloseIcon, DividersIcon } from './icons'

/**
 * Antique Brass Dividers: set point A and point B (anywhere on the globe, or a
 * lighthouse, port or wreck pin) and read the great-circle arc between them:
 * the true bearings at each end, the distance in nautical miles, leagues and
 * fathoms, and the passage time for three ships of different ages.
 */

const SOURCE = 'brass-dividers'
const CASING = 'brass-dividers-casing'
const LINE = 'brass-dividers-line'

const whole = (n: number) => Math.round(n).toLocaleString('en-GB')
const bearing = (b: number) => `${String(Math.round(b) % 360).padStart(3, '0')}° T`
const wrapLon = (lon: number) => ((((lon + 180) % 360) + 360) % 360) - 180

function pointName(p: DividerPoint) {
  return p.label ?? `${formatDM(p.lat, 'lat')} · ${formatDM(wrapLon(p.lon), 'lon')}`
}

function legMarker(letter: 'A' | 'B') {
  const el = document.createElement('div')
  el.className = 'kl-divider-point'
  el.setAttribute('aria-hidden', 'true')
  el.textContent = letter
  return el
}

/** The arc and its two needle points on the globe. */
function useDividerArc(map: MLMap, a: DividerPoint | null, b: DividerPoint | null, active: boolean) {
  const markers = useRef<{ a: Marker; b: Marker } | null>(null)
  useEffect(() => {
    if (!map.getSource(SOURCE)) {
      map.addSource(SOURCE, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } })
      map.addLayer({
        id: CASING,
        type: 'line',
        source: SOURCE,
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': '#0B131E', 'line-width': 5, 'line-opacity': 0.55 },
      })
      map.addLayer({
        id: LINE,
        type: 'line',
        source: SOURCE,
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': '#E2BF6E', 'line-width': 2.4, 'line-dasharray': [2.5, 1.6] },
      })
    }
    const ma = new Marker({ element: legMarker('A') })
    const mb = new Marker({ element: legMarker('B') })
    markers.current = { a: ma, b: mb }
    return () => {
      ma.remove()
      mb.remove()
      markers.current = null
      for (const id of [LINE, CASING]) if (map.getLayer(id)) map.removeLayer(id)
      if (map.getSource(SOURCE)) map.removeSource(SOURCE)
    }
  }, [map])

  useEffect(() => {
    const src = map.getSource(SOURCE) as GeoJSONSource | undefined
    const path = a && b ? greatCirclePath(a, b) : null
    src?.setData({
      type: 'FeatureCollection',
      features: path && path.length > 1 ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: path } }] : [],
    })
    const m = markers.current
    if (!m) return
    if (a) m.a.setLngLat([a.lon, a.lat]).addTo(map)
    else m.a.remove()
    if (b) m.b.setLngLat([b.lon, b.lat]).addTo(map)
    else m.b.remove()
  }, [map, a, b])

  // A crosshair while the dividers are out.
  useEffect(() => {
    if (!active) return
    const canvas = map.getCanvasContainer()
    canvas.classList.add('kl-dividers-active')
    return () => canvas.classList.remove('kl-dividers-active')
  }, [map, active])
}

export function BrassDividersTool({ map, style }: { map: MLMap; style?: CSSProperties }) {
  const { active, a, b } = useStore(dividers)
  useDividerArc(map, a, b, active)

  // Escape puts the dividers away.
  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') toggleDividers(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active])

  const m = useMemo(() => {
    if (!a || !b) return null
    const nm = greatCircleNm(a, b)
    return { nm, start: initialBearing(a, b), end: finalBearing(a, b) }
  }, [a, b])

  if (!active) return null
  const small = 'kl-touch kl-focus rounded-full border border-line px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft disabled:opacity-40'
  return (
    <section
      aria-label="Antique Brass Dividers"
      data-dividers-panel
      className="kl-glass kl-brass-panel absolute z-10 flex flex-col gap-2.5 rounded-2xl px-4 py-3"
      style={style}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-[#E2BF6E]">
          <DividersIcon />
          <span className="kl-eyebrow text-[#E2BF6E]">Antique Brass Dividers</span>
        </span>
        <button type="button" onClick={() => toggleDividers(false)} aria-label="Put away the dividers" className="kl-touch kl-focus -mr-2 inline-flex items-center justify-center rounded-full text-muted hover:text-ink">
          <CloseIcon />
        </button>
      </div>

      <ol className="flex flex-col gap-1 font-serif text-[0.92rem] leading-snug text-ink" aria-live="polite">
        <li className="flex items-baseline gap-2">
          <span className="kl-divider-key">A</span>
          {a ? <span data-divider-a>{pointName(a)}</span> : <span className="italic text-muted">Tap the globe, or a lighthouse, port or wreck</span>}
        </li>
        <li className="flex items-baseline gap-2">
          <span className="kl-divider-key">B</span>
          {b ? <span data-divider-b>{pointName(b)}</span> : <span className="italic text-muted">{a ? 'Now tap the second point' : '—'}</span>}
        </li>
      </ol>

      {m && (
        <>
          <dl className="grid grid-cols-3 gap-1.5" data-distance-nm={m.nm.toFixed(1)}>
            <div className="rounded-lg border border-hairline px-2 py-1.5">
              <dt className="kl-eyebrow">Naut. miles</dt>
              <dd className="font-mono text-[0.95rem] tabular-nums text-ink">{whole(m.nm)}</dd>
            </div>
            <div className="rounded-lg border border-hairline px-2 py-1.5">
              <dt className="kl-eyebrow">Leagues</dt>
              <dd className="font-mono text-[0.95rem] tabular-nums text-ink">{whole(m.nm / NM_PER_LEAGUE)}</dd>
            </div>
            <div className="rounded-lg border border-hairline px-2 py-1.5">
              <dt className="kl-eyebrow">Fathoms</dt>
              <dd className="font-mono text-[0.95rem] tabular-nums text-ink">{whole(m.nm * FATHOMS_PER_NM)}</dd>
            </div>
          </dl>
          <dl className="grid grid-cols-2 gap-1.5">
            <div className="rounded-lg border border-hairline px-2 py-1.5">
              <dt className="kl-eyebrow">Initial bearing</dt>
              <dd className="font-mono text-[0.95rem] tabular-nums text-ink" data-initial-bearing>
                {bearing(m.start)} <span className="text-faint">{compassPoint(m.start)}</span>
              </dd>
            </div>
            <div className="rounded-lg border border-hairline px-2 py-1.5">
              <dt className="kl-eyebrow">Final bearing</dt>
              <dd className="font-mono text-[0.95rem] tabular-nums text-ink" data-final-bearing>
                {bearing(m.end)} <span className="text-faint">{compassPoint(m.end)}</span>
              </dd>
            </div>
          </dl>
          <table className="w-full font-serif text-[0.9rem] text-ink" data-passage-times>
            <caption className="kl-eyebrow pb-1 text-left">Passage time, great circle, no stops</caption>
            <tbody className="divide-y divide-hairline">
              {PASSAGE_SHIPS.map((s) => (
                <tr key={s.id}>
                  <th scope="row" className="py-1 pr-2 text-left font-normal">
                    {s.name} <span className="font-mono text-[0.68rem] text-faint">{s.knots} kn</span>
                  </th>
                  <td className="py-1 text-right font-mono tabular-nums">{passageTime(m.nm, s.knots)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="font-serif text-[0.78rem] italic text-faint">The shortest path over a sphere; a ship would bend round any land in the way.</p>
        </>
      )}

      <div className="flex gap-1.5">
        <button type="button" className={small} disabled={!a} onClick={() => dividers.set({ active: true, a: null, b: null })}>
          Measure again
        </button>
        <button type="button" className={small} disabled={!a || !b} onClick={() => dividers.set({ active: true, a: b, b: a })}>
          Swap A &amp; B
        </button>
      </div>
    </section>
  )
}
