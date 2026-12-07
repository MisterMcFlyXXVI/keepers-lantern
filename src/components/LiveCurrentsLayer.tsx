import type { GeoJSONSource, Map as MLMap } from 'maplibre-gl'
import { useEffect } from 'react'
import { DASHES } from '../lib/currents'
import { fetchWithTimeout } from '../lib/net'
import { useStore } from '../lib/persisted'
import { liveCurrentsOn, liveCurrentsRetry, liveCurrentsStatus } from '../lib/scienceOverlays'

/**
 * Live ocean currents: Open-Meteo Marine's surface current (speed and set) is
 * sampled on a coarse grid over the part of the globe in view, and short
 * streamlines are traced through that field and animated. The bundled
 * gyres and Gulf Stream lines stay underneath, so if the feed is down the
 * layer still shows the great currents.
 */

const SOURCE = 'live-currents'
const LINE = 'live-currents-line'
const COLS = 10
const ROWS = 7
const STEPS = 7
const DEBOUNCE_MS = 900

interface Cell {
  lat: number
  lon: number
  /** Eastward and northward speed, knots. */
  u: number
  v: number
  kn: number
}

const wrap = (lon: number) => ((((lon + 180) % 360) + 360) % 360) - 180

/** The sea area in view, clamped to where the marine model has currents. */
function viewBox(map: MLMap) {
  const b = map.getBounds()
  let west = b.getWest()
  let east = b.getEast()
  if (east - west >= 300) {
    const c = map.getCenter().lng
    west = c - 150
    east = c + 150
  }
  const south = Math.max(-70, b.getSouth())
  const north = Math.min(75, b.getNorth())
  return { west, east, south, north }
}

async function sample(box: ReturnType<typeof viewBox>, signal: AbortSignal): Promise<{ grid: (Cell | null)[][]; dLon: number; dLat: number }> {
  const dLon = (box.east - box.west) / COLS
  const dLat = (box.north - box.south) / ROWS
  const lats: number[] = []
  const lons: number[] = []
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      lats.push(+(box.south + (r + 0.5) * dLat).toFixed(2))
      lons.push(+wrap(box.west + (c + 0.5) * dLon).toFixed(2))
    }
  const url =
    `https://marine-api.open-meteo.com/v1/marine?latitude=${lats.join(',')}&longitude=${lons.join(',')}` +
    `&current=ocean_current_velocity,ocean_current_direction`
  const res = await fetchWithTimeout(url, { signal, timeout: 15_000 })
  if (!res.ok) throw new Error(`Open-Meteo Marine ${res.status}`)
  const json = (await res.json()) as unknown
  const list = (Array.isArray(json) ? json : [json]) as { current?: { ocean_current_velocity?: number | null; ocean_current_direction?: number | null } }[]
  const grid: (Cell | null)[][] = []
  for (let r = 0; r < ROWS; r++) {
    const row: (Cell | null)[] = []
    for (let c = 0; c < COLS; c++) {
      const i = r * COLS + c
      const cur = list[i]?.current
      const kmh = cur?.ocean_current_velocity
      const dir = cur?.ocean_current_direction
      if (typeof kmh !== 'number' || typeof dir !== 'number') {
        row.push(null)
        continue
      }
      // The direction is the set: the way the water is going.
      const kn = kmh / 1.852
      const a = (dir * Math.PI) / 180
      row.push({ lat: lats[i], lon: box.west + (c + 0.5) * dLon, u: kn * Math.sin(a), v: kn * Math.cos(a), kn })
    }
    grid.push(row)
  }
  return { grid, dLon, dLat }
}

/** Short streamlines traced from each sea cell through the sampled field. */
function streamlines(box: ReturnType<typeof viewBox>, s: Awaited<ReturnType<typeof sample>>) {
  const at = (lon: number, lat: number): Cell | null => {
    const c = Math.floor((lon - box.west) / s.dLon)
    const r = Math.floor((lat - box.south) / s.dLat)
    return s.grid[r]?.[c] ?? null
  }
  const features: GeoJSON.Feature<GeoJSON.LineString, { kn: number }>[] = []
  for (const row of s.grid)
    for (const seed of row) {
      if (!seed || seed.kn < 0.05) continue
      const line: [number, number][] = [[seed.lon, seed.lat]]
      let lon = seed.lon
      let lat = seed.lat
      for (let k = 0; k < STEPS; k++) {
        const cell = at(lon, lat)
        if (!cell || cell.kn < 0.02) break
        // A step of up to a third of a cell, longer for faster water.
        const step = (Math.min(1, 0.35 + cell.kn / 2) * Math.min(s.dLon, s.dLat)) / 3
        lon += (cell.u / cell.kn) * step / Math.max(0.2, Math.cos((lat * Math.PI) / 180))
        lat += (cell.v / cell.kn) * step
        line.push([lon, lat])
      }
      if (line.length > 2) features.push({ type: 'Feature', properties: { kn: +seed.kn.toFixed(2) }, geometry: { type: 'LineString', coordinates: line } })
    }
  return features
}

export function LiveCurrentsLayer({ map, on, opacity }: { map: MLMap; on: boolean; opacity: number }) {
  const live = useStore(liveCurrentsOn)
  const active = on && live
  // "Try again" in the panel bumps this, which rebuilds the layer and fetches afresh.
  const retry = useStore(liveCurrentsRetry)

  useEffect(() => {
    if (!active) {
      liveCurrentsStatus.set({ state: 'off' })
      return
    }
    map.addSource(SOURCE, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } })
    map.addLayer({
      id: LINE,
      type: 'line',
      source: SOURCE,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': ['interpolate', ['linear'], ['get', 'kn'], 0, '#9FC4E8', 0.5, '#7FD1C7', 1.5, '#F4D58D', 3, '#F28C5B'],
        'line-width': ['interpolate', ['linear'], ['get', 'kn'], 0, 1, 2, 2.6],
        'line-opacity': 0.9 * opacity,
        'line-dasharray': DASHES[0],
      },
    })

    let ctrl: AbortController | null = null
    let timer = 0
    const load = () => {
      ctrl?.abort()
      ctrl = new AbortController()
      const box = viewBox(map)
      liveCurrentsStatus.set({ state: 'loading' })
      sample(box, ctrl.signal)
        .then((s) => {
          const features = streamlines(box, s)
          ;(map.getSource(SOURCE) as GeoJSONSource | undefined)?.setData({ type: 'FeatureCollection', features })
          liveCurrentsStatus.set({ state: 'ready', detail: `${features.length} live streamlines · Open-Meteo Marine, this hour` })
        })
        .catch((e: unknown) => {
          if ((e as Error)?.name === 'AbortError') return
          liveCurrentsStatus.set({ state: 'unavailable', detail: 'Open-Meteo Marine is not answering · showing the bundled gyres & Gulf Stream' })
        })
    }
    const onMove = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(load, DEBOUNCE_MS)
    }
    load()
    map.on('moveend', onMove)

    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    if (!still) {
      let step = 0
      let last = 0
      frame = requestAnimationFrame(function tick(t) {
        if (t - last > 80) {
          last = t
          step = (step + 1) % DASHES.length
          if (map.getLayer(LINE)) map.setPaintProperty(LINE, 'line-dasharray', DASHES[step])
        }
        frame = requestAnimationFrame(tick)
      })
    }
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(timer)
      ctrl?.abort()
      map.off('moveend', onMove)
      if (map.getLayer(LINE)) map.removeLayer(LINE)
      if (map.getSource(SOURCE)) map.removeSource(SOURCE)
    }
    // Opacity is applied below without refetching.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, active, retry])

  useEffect(() => {
    if (map.getLayer(LINE)) map.setPaintProperty(LINE, 'line-opacity', 0.9 * opacity)
  }, [map, opacity, active])

  return null
}
