/**
 * The rules behind `npm run check` (scripts/check-data.mjs loads this through Vite,
 * so it reads src/data exactly as the app does).
 *
 * It fails on:
 *  - two entries in one list sharing an id;
 *  - a latitude or longitude that cannot be on Earth;
 *  - a link (relatedIds, wreckId, a tour stop, a theme member, a myth stop, a trade
 *    stop) that points at an entry that does not exist;
 *  - a voyage or tour missing from the Tours directory, or a tour with no era;
 *  - a tour stop that names a voyage stop which is not on that voyage;
 *  - a sea route (voyage, pirate course, sea trade leg, mythic voyage, drift or
 *    course line) that crosses land where it did not before.
 *
 * Land crossings already known when the check was written are listed in
 * scripts/land-baseline.json: most are fjords, rivers and harbour mouths finer
 * than the 1:50m coastline. A crossing that is fixed drops out of the report; a
 * new one fails the check. `npm run check -- --update-baseline` rewrites the list.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { feature } from 'topojson-client'
import type { Topology } from 'topojson-specification'
import countries from 'world-atlas/countries-50m.json'
import { isWaypoint, smoothLine, unwrap } from '../src/lib/curves'
import { directoryProblems } from '../src/data/tours/directory'
import { LIGHTHOUSES } from '../src/data/lights/lighthouses'
import { SHIPWRECKS } from '../src/data/wrecks/shipwrecks'
import { VOYAGES } from '../src/data/voyages/voyages'
import { PIRATE_SITES } from '../src/data/pirates/pirates'
import { MARITIME_LANDMARKS, findMaritime } from '../src/data/places/maritimeLandmarks'
import { MYTHIC_VOYAGES } from '../src/data/places/maritimeMyths'
import { TRADE_ROUTES, TRADE_STOPS } from '../src/data/voyages/tradeRoutes'
import { TOURS } from '../src/data/tours/voyageOfTheWeek'
import { TOUR_WAYPOINT_MISSES } from '../src/data/tours/tourStops'
import { TOURS_WARTIME } from '../src/data/tours/toursWartime'
import { THEMES } from '../src/data/places/thematicLinks'
import { LIVESTREAMS } from '../src/data/places/livestreams'
import { WARTIME_CAMPAIGNS } from '../src/data/wartime/wartimeCampaigns'
import type { Selection } from '../src/state'

type LonLat = [number, number]
const modules = import.meta.glob('../src/data/**/*.ts', { eager: true }) as Record<string, Record<string, unknown>>
const BASELINE = new URL('./land-baseline.json', import.meta.url)

export async function runChecks({ updateBaseline = false } = {}) {
  const errors: string[] = []
  const notes: string[] = []

  // ── 1. Repeated ids and impossible coordinates, in every exported list ──
  let places = 0
  const seen = new WeakSet<object>()
  // [lon, lat] pairs are only looked for under these keys (elsewhere a pair of numbers is usually a span of years).
  const LINE_KEYS = new Set(['path', 'route', 'coordinates', 'legs', 'points', 'line', 'track', 'center', 'zones', 'geometry'])
  const walk = (v: unknown, where: string, depth = 0, inLine = false) => {
    if (!v || typeof v !== 'object' || depth > 8 || seen.has(v)) return
    seen.add(v)
    if (Array.isArray(v)) {
      if (inLine && v.length === 2 && typeof v[0] === 'number' && typeof v[1] === 'number') {
        const [lon, lat] = v
        if (!Number.isFinite(lon) || !Number.isFinite(lat) || Math.abs(lat) > 90 || Math.abs(lon) > 540) errors.push(`${where}: point [${lon}, ${lat}] is not on Earth`)
        return
      }
      const ids = new Map<string, number>()
      for (const x of v) {
        const id = x && typeof x === 'object' && 'id' in x ? (x as { id: unknown }).id : undefined
        if (typeof id === 'string') ids.set(id, (ids.get(id) ?? 0) + 1)
      }
      for (const [id, n] of ids) if (n > 1) errors.push(`${where}: id "${id}" is used ${n} times`)
      v.forEach((x, i) => walk(x, `${where}[${(x as { id?: string })?.id ?? i}]`, depth + 1, inLine))
      return
    }
    const o = v as Record<string, unknown>
    const lon = o.lon ?? o.lng
    if (typeof o.lat === 'number' && typeof lon === 'number') {
      places++
      if (!Number.isFinite(o.lat) || !Number.isFinite(lon) || Math.abs(o.lat) > 90 || Math.abs(lon) > 360) errors.push(`${where}: lat ${o.lat}, lon ${lon} is not on Earth`)
    }
    for (const [k, x] of Object.entries(o)) if (k !== 'selection') walk(x, `${where}.${k}`, depth + 1, inLine || LINE_KEYS.has(k))
  }
  for (const [file, mod] of Object.entries(modules)) {
    const name = file.split('/').pop()!.replace(/\.ts$/, '')
    for (const [exp, val] of Object.entries(mod)) walk(val, `${name}.${exp}`)
  }
  notes.push(`${Object.keys(modules).length} data files, ${places} placed entries checked for ids and coordinates`)

  // ── 2. Links between entries ──
  const has = {
    lighthouse: new Set(LIGHTHOUSES.map((x) => x.id)),
    wreck: new Set(SHIPWRECKS.map((x) => x.id)),
    voyage: new Set(VOYAGES.map((x) => x.id)),
    pirate: new Set(PIRATE_SITES.map((x) => x.id)),
    maritime: new Set(MARITIME_LANDMARKS.map((x) => x.id)),
  }
  const anyEntry = (id: string) => Object.values(has).some((s) => s.has(id))
  const linkCheck = (where: string, ids: string[] | undefined) => {
    for (const id of ids ?? []) if (!anyEntry(id)) errors.push(`${where}: links to "${id}", which is not in the atlas`)
  }
  for (const [file, mod] of Object.entries(modules)) {
    const name = file.split('/').pop()!.replace(/\.ts$/, '')
    for (const [exp, val] of Object.entries(mod)) {
      if (!Array.isArray(val)) continue
      for (const x of val) if (x && typeof x === 'object' && 'relatedIds' in x) linkCheck(`${name}.${exp}[${(x as { id: string }).id}].relatedIds`, (x as { relatedIds?: string[] }).relatedIds)
    }
  }
  for (const v of VOYAGES)
    for (const s of v.route)
      if (isWaypoint(s) && s.wreckId && !has.wreck.has(s.wreckId)) errors.push(`Voyage ${v.id}, stop "${s.name}": wreckId "${s.wreckId}" is not a wreck`)
  for (const t of THEMES)
    for (const m of t.members) if (!has[m.kind].has(m.id)) errors.push(`Theme ${t.id}: ${m.kind} "${m.id}" does not exist`)
  for (const mv of MYTHIC_VOYAGES)
    for (const s of mv.stops) if (s.mythId && !findMaritime(s.mythId)) errors.push(`Mythic voyage ${mv.id}, stop "${s.name}": myth "${s.mythId}" does not exist`)
  const tradeStops = new Set(TRADE_STOPS.map((s) => s.id))
  for (const r of TRADE_ROUTES) for (const id of r.stops) if (!tradeStops.has(id)) errors.push(`Trade route ${r.id}: stop "${id}" does not exist`)

  const streams = new Set(LIVESTREAMS.map((s) => s.id))
  const selectionProblem = (s: Selection): string | null => {
    switch (s.kind) {
      case 'lighthouse':
      case 'wreck':
      case 'pirate':
      case 'maritime':
        return has[s.kind].has(s.id) ? null : `${s.kind} "${s.id}" does not exist`
      case 'stream':
        return streams.has(s.id) ? null : `livestream "${s.id}" does not exist`
      case 'waypoint': {
        const v = VOYAGES.find((x) => x.id === s.voyageId)
        if (!v) return `voyage "${s.voyageId}" does not exist`
        return s.index < v.route.filter(isWaypoint).length ? null : `voyage "${s.voyageId}" has no stop ${s.index + 1}`
      }
      case 'campaign': {
        const c = WARTIME_CAMPAIGNS.find((x) => x.id === s.id)
        if (!c) return `campaign "${s.id}" does not exist`
        return c.phases.some((p) => p.phaseId === s.phaseId) ? null : `campaign "${s.id}" has no phase "${s.phaseId}"`
      }
      default:
        return null
    }
  }
  for (const t of [...TOURS, ...TOURS_WARTIME])
    t.stops.forEach((st, i) => {
      const p = selectionProblem(st.selection)
      if (p) errors.push(`Tour ${t.id}, stop ${i + 1} "${st.title}": ${p}`)
      if (st.voyageId && !has.voyage.has(st.voyageId)) errors.push(`Tour ${t.id}, stop ${i + 1}: voyage "${st.voyageId}" does not exist`)
    })
  for (const m of TOUR_WAYPOINT_MISSES) errors.push(`A tour names stop "${m.name}" on voyage ${m.voyageId}, but the voyage has no stop of that name (it would open at the first stop)`)

  // ── 3. The Tours directory ──
  errors.push(...directoryProblems())

  // ── 4. Sea routes that cross land ──
  const hits = landHits()
  const key = (h: LandHit) => `${h.route} :: ${h.leg}`
  const baseline: string[] = updateBaseline ? [] : JSON.parse(readFileSync(BASELINE, 'utf8')).known
  const found = [...new Set(hits.map(key))].sort()
  if (updateBaseline) {
    writeFileSync(BASELINE, JSON.stringify({ note: 'Known land crossings, mostly fjords, rivers and harbour mouths finer than the 1:50m coastline. Fix one and remove it; never add one to hide a real mistake.', known: found }, null, 2) + '\n')
    notes.push(`land baseline rewritten with ${found.length} known crossings`)
  } else {
    const fresh = hits.filter((h) => !baseline.includes(key(h)))
    for (const h of fresh) errors.push(`${h.route}: the line crosses land ${h.leg} (near ${h.at[1].toFixed(2)}, ${h.at[0].toFixed(2)})`)
    const fixed = baseline.filter((k) => !found.includes(k))
    if (fixed.length) notes.push(`${fixed.length} known land crossing(s) no longer happen; remove from scripts/land-baseline.json: ${fixed.join('; ')}`)
    notes.push(`sea routes checked against the coastline (${baseline.length - fixed.length} known, ${fresh.length} new crossings)`)
  }

  return { errors, notes }
}

// ─────────────────────────── land test ───────────────────────────

interface LandHit {
  route: string
  leg: string
  at: LonLat
}

type Ring = { pts: LonLat[]; box: [number, number, number, number] }
let LAND: Ring[][] | null = null

function land(): Ring[][] {
  if (LAND) return LAND
  const topo = countries as unknown as Topology
  const fc = feature(topo, topo.objects.countries) as unknown as GeoJSON.FeatureCollection<GeoJSON.Polygon | GeoJSON.MultiPolygon>
  const polys: Ring[][] = []
  for (const f of fc.features) {
    if (!f.geometry) continue
    const list = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
    for (const poly of list) {
      polys.push(
        poly.map((ring) => {
          // Rings that cross the antimeridian are unwrapped into one continuous run.
          const pts: LonLat[] = []
          for (const [x, y] of ring as LonLat[]) {
            let l = x
            if (pts.length) {
              const prev = pts[pts.length - 1][0]
              while (l - prev > 180) l -= 360
              while (l - prev < -180) l += 360
            }
            pts.push([l, y])
          }
          let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
          for (const [x, y] of pts) {
            x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y)
          }
          return { pts, box: [x0, y0, x1, y1] }
        }),
      )
    }
  }
  return (LAND = polys)
}

const inRing = (r: Ring, x: number, y: number) => {
  const [x0, y0, x1, y1] = r.box
  if (x < x0 || x > x1 || y < y0 || y > y1) return false
  let inside = false
  const p = r.pts
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i]
    const [xj, yj] = p[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

export function onLand([lon, lat]: LonLat): boolean {
  for (const poly of land()) {
    for (const shift of [0, 360, -360]) {
      const x = lon + shift
      if (inRing(poly[0], x, lat) && !poly.slice(1).some((h) => inRing(h, x, lat))) return true
    }
  }
  return false
}

const KM = 111.32
const distKm = (a: LonLat, b: LonLat) => {
  const dLon = ((((a[0] - b[0]) % 360) + 540) % 360) - 180
  const dx = dLon * Math.cos(((a[1] + b[1]) / 2) * (Math.PI / 180))
  return Math.hypot(dx, a[1] - b[1]) * KM
}

/**
 * Tests one drawn line, every ~10 km. `ends` are the named places it calls at
 * (ports sit on the coast, so samples within 20 km of one are not counted);
 * `legName(j)` names the stretch that drawn segment j belongs to, or null for a
 * stretch meant to cross land, so a report says where to look.
 */
function testLine(route: string, drawn: LonLat[], ends: LonLat[], legName: (j: number) => string | null, out: LandHit[]) {
  const reported = new Set<string>()
  for (let j = 0; j < drawn.length - 1; j++) {
    const leg = legName(j)
    if (leg === null || reported.has(leg)) continue
    const [a, b] = [drawn[j], drawn[j + 1]]
    const n = Math.max(1, Math.ceil(distKm(a, b) / 10))
    for (let s = 0; s <= n; s++) {
      const p: LonLat = [a[0] + ((b[0] - a[0]) * s) / n, a[1] + ((b[1] - a[1]) * s) / n]
      if (ends.some((e) => distKm(p, e) < 20)) continue
      if (onLand(p)) {
        reported.add(leg)
        out.push({ route, leg, at: p })
        break
      }
    }
  }
}

function landHits(): LandHit[] {
  const out: LandHit[] = []

  for (const v of VOYAGES) {
    if (v.routeType === 'overland') continue
    const pts = v.route.map((p): LonLat => (isWaypoint(p) ? [p.lon, p.lat] : p))
    const stops = v.route.filter(isWaypoint)
    // For each source segment: the leg it belongs to (named by the stops around it), or null for an intended land leg.
    const legOf: (string | null)[] = []
    let from = isWaypoint(v.route[0]) ? `“${v.route[0].name}”` : 'the start'
    for (let i = 0; i < v.route.length - 1; i++) {
      const next = v.route.slice(i + 1).find(isWaypoint)
      legOf.push(next?.routeType === 'overland' ? null : `between ${from} and ${next ? `“${next.name}”` : 'the end'}`)
      const p = v.route[i + 1]
      if (isWaypoint(p)) from = `“${p.name}”`
    }
    const drawn = smoothLine(pts)
    // smoothLine's default turns each source segment into 14 drawn ones (lines of 2 points are left straight).
    const STEPS = pts.length < 3 ? 1 : 14
    testLine(`Voyage ${v.id}`, drawn, stops.map((s) => [s.lon, s.lat]), (j) => legOf[Math.min(legOf.length - 1, Math.floor(j / STEPS))] ?? null, out)
  }
  for (const p of PIRATE_SITES) {
    if (!p.path || p.path.length < 2) continue
    testLine(`Pirate course ${p.id}`, smoothLine(p.path), [p.path[0], p.path[p.path.length - 1]], () => 'along the course', out)
  }
  for (const r of TRADE_ROUTES)
    r.legs.forEach((leg, li) => {
      if (leg.mode !== 'sea') return
      testLine(`Trade route ${r.id}`, unwrap(leg.path), leg.path, () => `on sea leg ${li + 1}`, out)
    })
  for (const mv of MYTHIC_VOYAGES) testLine(`Mythic voyage ${mv.id}`, smoothLine(mv.path), [mv.path[0], mv.path[mv.path.length - 1]], () => 'along the course', out)
  for (const m of MARITIME_LANDMARKS) {
    if (!m.route || (m.routeKind !== 'drift' && m.routeKind !== 'course')) continue
    testLine(`${m.routeKind === 'drift' ? 'Drift' : 'Course'} line ${m.id}`, unwrap(m.route), [[m.lon, m.lat], m.route[0], m.route[m.route.length - 1]], () => 'along the line', out)
  }
  return out
}
