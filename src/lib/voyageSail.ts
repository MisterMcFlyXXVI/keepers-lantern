import { Marker, type GeoJSONSource, type Map as MLMap } from 'maplibre-gl'
import { HEADING_SHIP } from './markerGlyphs'

/**
 * Voyage lines that "sail": a newly shown voyage draws itself from its first
 * stop to its last with a small ship riding the tip, and moving between stops
 * of one voyage sends the ship along that stretch of the route. With reduced
 * motion turned on, nothing moves: the lines simply appear.
 */

export const SAIL_SOURCE = 'atlas-voyage-sail'

type Coord = [number, number]

const reduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** Initial bearing from a to b, in degrees clockwise from north. */
function bearing(a: Coord, b: Coord) {
  const φ1 = (a[1] * Math.PI) / 180
  const φ2 = (b[1] * Math.PI) / 180
  const Δλ = ((b[0] - a[0]) * Math.PI) / 180
  const y = Math.sin(Δλ) * Math.cos(φ2)
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ)
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360
}

/** Cumulative lengths along a line (flat degrees, which is all the pacing needs). */
function lengths(line: Coord[]) {
  const out = [0]
  for (let i = 1; i < line.length; i++) out.push(out[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]))
  return out
}

/** The line cut at fraction t of its length, and the heading at the cut. */
function cut(line: Coord[], acc: number[], t: number): { part: Coord[]; tip: Coord; heading: number } {
  const target = acc[acc.length - 1] * t
  let i = 1
  while (i < acc.length - 1 && acc[i] < target) i++
  const span = acc[i] - acc[i - 1] || 1
  const f = Math.min(1, Math.max(0, (target - acc[i - 1]) / span))
  const a = line[i - 1]
  const b = line[i]
  const tip: Coord = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]
  return { part: [...line.slice(0, i), tip], tip, heading: bearing(a, b) }
}

/** Index of the line vertex nearest a stop. */
export function nearestVertex(line: Coord[], p: Coord) {
  let best = 0
  let bestD = Infinity
  line.forEach((c, i) => {
    const dλ = ((((c[0] - p[0]) % 360) + 540) % 360) - 180
    const d = Math.hypot(dλ, c[1] - p[1])
    if (d < bestD) {
      bestD = d
      best = i
    }
  })
  return best
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

interface Run {
  id: string
  color: string
  line: Coord[]
  acc: number[]
  /** Whether the line itself is being drawn (true) or only the ship sails over a drawn line. */
  drawing: boolean
  start: number
  ms: number
  ship: Marker
}

export class VoyageSailer {
  private runs = new Map<string, Run>()
  private frame = 0
  private onDrawn: (drawingIds: string[]) => void
  private map: MLMap

  /** onDrawn is told which voyages are still being drawn, so the full lines can hide them meanwhile. */
  constructor(map: MLMap, onDrawn: (drawingIds: string[]) => void) {
    this.map = map
    this.onDrawn = onDrawn
    map.addSource(SAIL_SOURCE, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } })
  }

  /** Draws a whole voyage line from its start, ship at the tip. */
  draw(id: string, color: string, line: Coord[]) {
    if (reduced() || line.length < 2) return
    this.start(id, color, line, true, Math.min(3200, 1400 + line.length * 4))
  }

  /** Sails the ship along an already drawn stretch of a voyage. */
  sail(id: string, color: string, stretch: Coord[]) {
    if (reduced() || stretch.length < 2) return
    // A voyage still drawing itself keeps its own ship.
    if (this.runs.get(id)?.drawing) return
    this.start(id, color, stretch, false, Math.min(2600, 1100 + stretch.length * 6))
  }

  private start(id: string, color: string, line: Coord[], drawing: boolean, ms: number) {
    this.stop(id)
    const el = document.createElement('div')
    el.className = 'kl-sail-ship'
    el.style.setProperty('--kl-voyage', color)
    el.innerHTML = HEADING_SHIP
    el.setAttribute('aria-hidden', 'true')
    const ship = new Marker({ element: el, opacityWhenCovered: 0, rotationAlignment: 'map', pitchAlignment: 'map' }).setLngLat(line[0]).addTo(this.map)
    this.runs.set(id, { id, color, line, acc: lengths(line), drawing, start: performance.now(), ms, ship })
    this.changed()
    if (!this.frame) this.frame = requestAnimationFrame(this.tick)
  }

  private stop(id: string) {
    const r = this.runs.get(id)
    if (!r) return
    const el = r.ship.getElement()
    el.classList.add('is-moored')
    window.setTimeout(() => r.ship.remove(), 600)
    this.runs.delete(id)
  }

  private changed() {
    this.onDrawn([...this.runs.values()].filter((r) => r.drawing).map((r) => r.id))
  }

  private tick = (now: number) => {
    this.frame = 0
    const features: GeoJSON.Feature[] = []
    let ended = false
    for (const r of [...this.runs.values()]) {
      const t = Math.min(1, (now - r.start) / r.ms)
      const { part, tip, heading } = cut(r.line, r.acc, ease(t))
      r.ship.setLngLat(tip).setRotation(heading)
      if (r.drawing && t < 1) features.push({ type: 'Feature', properties: { id: r.id, color: r.color }, geometry: { type: 'LineString', coordinates: part } })
      if (t >= 1) {
        this.stop(r.id)
        ended = true
      }
    }
    ;(this.map.getSource(SAIL_SOURCE) as GeoJSONSource | undefined)?.setData({ type: 'FeatureCollection', features })
    if (ended) this.changed()
    if (this.runs.size) this.frame = requestAnimationFrame(this.tick)
  }

  /** Drops a voyage's run at once (its layer was switched off). */
  cancel(id: string) {
    if (!this.runs.has(id)) return
    this.stop(id)
    this.changed()
  }

  destroy() {
    cancelAnimationFrame(this.frame)
    for (const r of this.runs.values()) r.ship.remove()
    this.runs.clear()
    if (this.map.getSource(SAIL_SOURCE)) this.map.removeSource(SAIL_SOURCE)
  }
}
