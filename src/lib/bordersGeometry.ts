import polygonClipping, { type MultiPolygon as PcMulti, type Polygon as PcPoly } from 'polygon-clipping'

type Geom = PcPoly | PcMulti

/**
 * The cartography behind Historic Borders & Empires, kept free of the DOM so it
 * runs in a Web Worker (lib/bordersWorker):
 * - rings that cross the antimeridian are unwrapped and cut at ±180°;
 * - interior frontiers of the older maps are softened with Chaikin corner-cutting,
 *   keeping every junction of three or more territories (and every coast) fixed,
 *   so neighbours stay seamless;
 * - fills are clipped against the bundled Natural Earth land, so maritime borders
 *   follow the coast instead of cutting chords across the sea;
 * - frontier lines are drawn once per shared edge, classed as established or
 *   fluid, and kept on land with a land raster.
 */

export type Pt = [number, number]
export type Ring = Pt[]
/** One polygon: an outer ring, then its holes. */
export type Poly = Ring[]

const crosses = (r: Ring) => r.some((p, i) => i > 0 && Math.abs(p[0] - r[i - 1][0]) > 180)
const polar = (r: Ring) => r.some((p) => Math.abs(p[1]) > 89.5)
const shift = (poly: Poly, dx: number): Poly => poly.map((r) => r.map(([x, y]) => [x + dx, y] as Pt))

/** A ring made continuous across the antimeridian (longitudes may run past ±180). */
function unwrap(r: Ring): Ring {
  let off = 0
  return r.map(([x, y], i) => {
    if (i > 0) {
      const prev = r[i - 1][0]
      if (x - prev > 180) off -= 360
      else if (prev - x > 180) off += 360
    }
    return [x + off, y] as Pt
  })
}

const meanX = (r: Ring) => r.reduce((s, p) => s + p[0], 0) / Math.max(1, r.length)
const box = (x0: number, x1: number): PcPoly => [
  [
    [x0, -90],
    [x1, -90],
    [x1, 90],
    [x0, 90],
    [x0, -90],
  ],
]

function safe(op: () => PcMulti): PcMulti {
  try {
    return op()
  } catch {
    return []
  }
}

/** A polygon cut into pieces that each lie within -180…180. Polar rings (Antarctica) are left as they are. */
export function splitAntimeridian(poly: Poly): Poly[] {
  if (!poly.length || !crosses(poly[0]) || polar(poly[0])) return [poly]
  const outer = unwrap(poly[0])
  const cx = meanX(outer)
  const rings: Poly = [outer]
  for (const hole of poly.slice(1)) {
    const h = unwrap(hole)
    const dx = Math.round((cx - meanX(h)) / 360) * 360
    rings.push(dx ? h.map(([x, y]) => [x + dx, y] as Pt) : h)
  }
  const out: Poly[] = []
  for (const k of [-1, 0, 1]) {
    const shifted = shift(rings, k * 360)
    out.push(...(safe(() => polygonClipping.intersection(shifted as PcPoly, box(-180, 180))) as Poly[]))
  }
  return out.length ? out : [poly]
}

// --- Chaikin corner-cutting on shared frontiers ---------------------------------------

const key = (p: Pt) => `${Math.round(p[0] * 1e6)},${Math.round(p[1] * 1e6)}`

/** The ring without its closing point. */
const open = (r: Ring): Ring => (r.length > 1 && r[0][0] === r[r.length - 1][0] && r[0][1] === r[r.length - 1][1] ? r.slice(0, -1) : r)
const close = (r: Ring): Ring => (r.length ? [...r, r[0]] : r)

function chaikinOpen(chain: Ring, passes: number): Ring {
  let c = chain
  for (let n = 0; n < passes && c.length > 2; n++) {
    const out: Ring = [c[0]]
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

function chaikinClosed(ring: Ring, passes: number): Ring {
  let c = ring
  for (let n = 0; n < passes && c.length > 2; n++) {
    const out: Ring = []
    for (let i = 0; i < c.length; i++) {
      const [ax, ay] = c[i]
      const [bx, by] = c[(i + 1) % c.length]
      out.push([0.75 * ax + 0.25 * bx, 0.75 * ay + 0.25 * by], [0.25 * ax + 0.75 * bx, 0.25 * ay + 0.75 * by])
    }
    c = out
  }
  return c
}

/**
 * Softens the frontiers two territories share. A vertex is held fixed unless
 * exactly two territories use it, so coasts, junctions and the meeting of a
 * frontier with the coast never move, and both sides of a frontier are cut the
 * same way (the scheme is symmetric), leaving no slivers between neighbours.
 */
export function smoothFrontiers(features: Poly[][], passes = 2): Poly[][] {
  const count = new Map<string, number>()
  for (const polys of features) {
    const seen = new Set<string>()
    for (const poly of polys) for (const r of poly) for (const p of open(r)) seen.add(key(p))
    for (const k of seen) count.set(k, (count.get(k) ?? 0) + 1)
  }
  return features.map((polys) =>
    polys.map((poly) =>
      poly.map((ring) => {
        const r = open(ring)
        if (r.length < 3) return ring
        const fixed = r.map((p) => count.get(key(p)) !== 2)
        const first = fixed.indexOf(true)
        if (first < 0) return close(chaikinClosed(r, passes))
        const rot = [...r.slice(first), ...r.slice(0, first)]
        const fx = [...fixed.slice(first), ...fixed.slice(0, first)]
        rot.push(rot[0])
        fx.push(true)
        const out: Ring = [rot[0]]
        let start = 0
        for (let i = 1; i < rot.length; i++) {
          if (!fx[i]) continue
          const chain = rot.slice(start, i + 1)
          out.push(...(chain.length > 2 ? chaikinOpen(chain, passes) : chain).slice(1))
          start = i
        }
        return out
      }),
    ),
  )
}

// --- Land ------------------------------------------------------------------------

export interface LandPoly {
  poly: Poly
  bbox: [number, number, number, number]
}

function bboxOf(polys: Poly[]): [number, number, number, number] {
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity
  for (const poly of polys)
    for (const [x, y] of poly[0] ?? []) {
      if (x < x0) x0 = x
      if (x > x1) x1 = x
      if (y < y0) y0 = y
      if (y > y1) y1 = y
    }
  return [x0, y0, x1, y1]
}

export function landIndex(polys: Poly[]): LandPoly[] {
  return polys.filter((p) => p.length && p[0].length > 3).map((poly) => ({ poly, bbox: bboxOf([poly]) }))
}

/** A land raster at 0.1°, for fast on-land tests of points along frontier lines. */
export class LandMask {
  static RES = 10
  readonly w = 360 * LandMask.RES
  readonly h = 180 * LandMask.RES
  readonly bits: Uint8Array

  constructor(land: LandPoly[]) {
    this.bits = new Uint8Array(this.w * this.h)
    const R = LandMask.RES
    for (const { poly, bbox } of land) {
      const j0 = Math.max(0, Math.floor((90 - bbox[3]) * R))
      const j1 = Math.min(this.h - 1, Math.ceil((90 - bbox[1]) * R))
      for (let j = j0; j <= j1; j++) {
        const lat = 90 - (j + 0.5) / R
        const xs: number[] = []
        for (const ring of poly)
          for (let i = 0, k = ring.length - 1; i < ring.length; k = i++) {
            const [xi, yi] = ring[i]
            const [xk, yk] = ring[k]
            if (yi > lat !== yk > lat) xs.push(xi + ((lat - yi) * (xk - xi)) / (yk - yi))
          }
        xs.sort((a, b) => a - b)
        for (let n = 0; n + 1 < xs.length; n += 2) {
          const a = Math.max(0, Math.ceil((xs[n] + 180) * R - 0.5))
          const b = Math.min(this.w - 1, Math.floor((xs[n + 1] + 180) * R - 0.5))
          if (b >= a) this.bits.fill(1, j * this.w + a, j * this.w + b + 1)
        }
      }
    }
  }

  at(lon: number, lat: number): boolean {
    const R = LandMask.RES
    let i = Math.floor((lon + 180) * R)
    i = ((i % this.w) + this.w) % this.w
    const j = Math.min(this.h - 1, Math.max(0, Math.floor((90 - lat) * R)))
    return this.bits[j * this.w + i] === 1
  }

  /** On land and at least `d` degrees from the sea on every side. */
  inland(lon: number, lat: number, d = 0.6): boolean {
    const dx = Math.min(5, d / Math.max(0.05, Math.cos((lat * Math.PI) / 180)))
    return this.at(lon, lat) && this.at(lon + dx, lat) && this.at(lon - dx, lat) && this.at(lon, lat + d) && this.at(lon, lat - d)
  }
}

// --- Clipping fills to the coast ------------------------------------------------------

const overlaps = (a: number[], b: number[]) => a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1]
const inside = (a: number[], b: number[]) => a[0] >= b[0] && a[2] <= b[2] && a[1] >= b[1] && a[3] <= b[3]

/** Sutherland–Hodgman: a ring cut to a box. Any sliver it leaves lies on the box edge, outside the territory. */
function clipRingToBox(ring: Ring, [x0, y0, x1, y1]: number[]): Ring {
  const edges: [(p: Pt) => boolean, (a: Pt, b: Pt) => Pt][] = [
    [(p) => p[0] >= x0, (a, b) => [x0, a[1] + ((b[1] - a[1]) * (x0 - a[0])) / (b[0] - a[0])]],
    [(p) => p[0] <= x1, (a, b) => [x1, a[1] + ((b[1] - a[1]) * (x1 - a[0])) / (b[0] - a[0])]],
    [(p) => p[1] >= y0, (a, b) => [a[0] + ((b[0] - a[0]) * (y0 - a[1])) / (b[1] - a[1]), y0]],
    [(p) => p[1] <= y1, (a, b) => [a[0] + ((b[0] - a[0]) * (y1 - a[1])) / (b[1] - a[1]), y1]],
  ]
  let pts = open(ring)
  for (const [inn, cut] of edges) {
    if (!pts.length) break
    const out: Ring = []
    for (let i = 0; i < pts.length; i++) {
      const a = pts[(i + pts.length - 1) % pts.length]
      const b = pts[i]
      if (inn(b)) {
        if (!inn(a)) out.push(cut(a, b))
        out.push(b)
      } else if (inn(a)) out.push(cut(a, b))
    }
    pts = out
  }
  return pts.length >= 3 ? close(pts) : []
}

function clipPolyToBox(l: LandPoly, bb: number[]): Poly | null {
  if (inside(l.bbox, bb)) return l.poly
  const outer = clipRingToBox(l.poly[0], bb)
  if (!outer.length) return null
  const holes = l.poly
    .slice(1)
    .map((h) => clipRingToBox(h, bb))
    .filter((h) => h.length)
  return [outer, ...holes]
}

/**
 * A territory clipped to the land it covers. A territory that would vanish
 * (a small island Natural Earth does not draw at 1:50m) keeps its own shape.
 */
export function clipToLand(polys: Poly[], land: LandPoly[]): Poly[] {
  const [x0, y0, x1, y1] = bboxOf(polys)
  const bb = [x0, y0, x1, y1]
  const pad = [x0 - 0.05, y0 - 0.05, x1 + 0.05, y1 + 0.05]
  const pieces: PcMulti[] = []
  for (const l of land) {
    if (!overlaps(bb, l.bbox)) continue
    const cut = clipPolyToBox(l, pad)
    if (!cut) continue
    const part = safe(() => polygonClipping.intersection(polys as PcMulti, cut as PcPoly))
    if (part.length) pieces.push(part)
  }
  if (!pieces.length) return polys
  if (pieces.length === 1) return pieces[0] as Poly[]
  const joined = safe(() => polygonClipping.union(...(pieces as [Geom, ...Geom[]])))
  return (joined.length ? joined : pieces.flat()) as Poly[]
}

/** Approximate area in square degrees, scaled by latitude (only used to rank polities). */
export function roughArea(polys: Poly[]): number {
  let a = 0
  for (const poly of polys)
    poly.forEach((ring, n) => {
      let s = 0
      let lat = 0
      for (let i = 0, k = ring.length - 1; i < ring.length; k = i++) {
        s += ring[k][0] * ring[i][1] - ring[i][0] * ring[k][1]
        lat += ring[i][1]
      }
      const v = Math.abs(s / 2) * Math.cos(((lat / Math.max(1, ring.length)) * Math.PI) / 180)
      a += n === 0 ? v : -v
    })
  return Math.max(0, a)
}

// --- Frontier lines ---------------------------------------------------------------------

export type FrontierKind = 'fixed' | 'fluid'
export interface FrontierLine {
  kind: FrontierKind
  coords: Pt[]
}

const STEP = 0.1

/**
 * The frontier lines of a map, each shared edge drawn once. An edge two
 * territories share is "fluid" when either side has approximate borders. An
 * edge only one territory has (a coast, or the edge of unmapped land) is drawn,
 * as fluid, only where it runs well inland, so coasts are left to the base map
 * (and not at all when `unshared` is false, as for today's map). The seams the
 * antimeridian cut leaves at ±180° are never drawn.
 * Every line is cut where it leaves the land.
 */
export function frontierLines(features: { polys: Poly[]; fluid: boolean }[], mask: LandMask, unshared = true): FrontierLine[] {
  const segKey = (a: Pt, b: Pt) => {
    const ka = key(a)
    const kb = key(b)
    return ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`
  }
  const owners = new Map<string, number[]>()
  features.forEach((f, i) => {
    for (const poly of f.polys)
      for (const r of poly)
        for (let n = 1; n < r.length; n++) {
          const k = segKey(r[n - 1], r[n])
          const o = owners.get(k)
          if (!o) owners.set(k, [i])
          else if (o[o.length - 1] !== i) o.push(i)
        }
  })

  const lines: FrontierLine[] = []
  const pathLength = (c: Pt[]) => c.reduce((d, p, n) => (n ? d + Math.hypot(p[0] - c[n - 1][0], p[1] - c[n - 1][1]) : 0), 0)
  const emit = (kind: FrontierKind, shared: boolean, run: Pt[]) => {
    if (run.length < 2) return
    // An unshared edge is kept only in long stretches: short bits are the shores of fjords and lakes.
    const keep = (c: Pt[]) => c.length > 1 && (shared || pathLength(c) >= 1.5)
    const test = shared ? (x: number, y: number) => mask.at(x, y) : (x: number, y: number) => mask.inland(x, y)
    let cur: Pt[] = []
    let inside = test(run[0][0], run[0][1])
    if (inside) cur.push(run[0])
    for (let n = 1; n < run.length; n++) {
      const [ax, ay] = run[n - 1]
      const [bx, by] = run[n]
      const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / STEP))
      for (let s = 1; s <= steps; s++) {
        const t = s / steps
        const x = ax + (bx - ax) * t
        const y = ay + (by - ay) * t
        const now = test(x, y)
        if (now !== inside) {
          if (inside) {
            cur.push([x, y])
            if (keep(cur)) lines.push({ kind, coords: cur })
            cur = []
          } else cur = [[x, y]]
          inside = now
        } else if (now && s === steps) cur.push([bx, by])
      }
    }
    if (keep(cur)) lines.push({ kind, coords: cur })
  }

  features.forEach((f, i) => {
    for (const poly of f.polys)
      for (const r of poly) {
        let run: Pt[] = []
        let runKind: FrontierKind = 'fixed'
        let runShared = false
        const flush = () => {
          emit(runKind, runShared, run)
          run = []
        }
        for (let n = 1; n < r.length; n++) {
          const a = r[n - 1]
          const b = r[n]
          const o = owners.get(segKey(a, b))!
          const seam = Math.abs(a[0]) === 180 && a[0] === b[0]
          if (o[0] !== i || Math.abs(b[0] - a[0]) > 180 || seam || (!unshared && o.length < 2)) {
            flush()
            continue
          }
          const shared = o.length > 1
          const kind: FrontierKind = !shared || o.some((j) => features[j].fluid) ? 'fluid' : 'fixed'
          if (run.length && (kind !== runKind || shared !== runShared)) flush()
          if (!run.length) {
            run.push(a)
            runKind = kind
            runShared = shared
          }
          run.push(b)
        }
        flush()
      }
  })
  return lines
}
