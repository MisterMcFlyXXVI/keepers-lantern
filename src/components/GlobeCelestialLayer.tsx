import { Marker, type GeoJSONSource, type Map as MLMap } from 'maplibre-gl'
import { useEffect, useRef, useState } from 'react'
import { moonHorizon, moonSvg, nightSky, subLunarPoint } from '../lib/celestialOverlay'
import { useStore } from '../lib/persisted'
import { moonArcOn, nightSkyOn } from '../lib/skyOverlays'
import { sunTime } from '../lib/sunlight'

/**
 * The sky laid on the globe (Weather & Sky Overlays):
 *  • Sub-Lunar Point & Horizon Moonrise Arc: the point with the Moon overhead,
 *    in a silver-brass phase medallion, and the great circle where the Moon is
 *    on the horizon, rising along its western half and setting along its eastern.
 *  • Night-Sky Constellation & Ecliptic Projection: Orion, the Plough, the
 *    Southern Cross and six more drawn at their stars' geographical positions,
 *    with the ecliptic and the celestial equator, shown only where it is night.
 * Both follow the Live Sunlight time scrubber when it is set, and otherwise
 * advance each minute.
 */

const MOON_SRC = 'kl-moon-horizon'
const MOON_RISE = 'kl-moon-rise'
const MOON_SET = 'kl-moon-set'
const SKY_SRC = 'kl-night-sky'
const SKY_STAR_SRC = 'kl-night-stars'
const SKY_FIG = 'kl-night-figures'
const SKY_FIG_GLOW = 'kl-night-figures-glow'
const SKY_CIRCLES = 'kl-night-circles'
const SKY_STARS = 'kl-night-stars-dots'

const empty = (): GeoJSON.FeatureCollection => ({ type: 'FeatureCollection', features: [] })

/** The moment shown: the scrubbed time if any, else now, refreshed every minute. */
function useSkyClock(on: boolean) {
  const picked = useStore(sunTime)
  const [tick, setTick] = useState(() => Date.now())
  useEffect(() => {
    if (!on || picked != null) return
    const t = window.setInterval(() => setTick(Date.now()), 60_000)
    return () => window.clearInterval(t)
  }, [on, picked])
  return picked ?? tick
}

function tag(node: HTMLElement, data: Record<string, string>) {
  for (const [k, v] of Object.entries(data)) node.dataset[k] = v
}

function plate(cls: string, html: string, label?: string) {
  const el = document.createElement('div')
  el.className = cls
  el.innerHTML = html
  if (label) {
    el.setAttribute('role', 'img')
    el.setAttribute('aria-label', label)
    el.title = label
  } else el.setAttribute('aria-hidden', 'true')
  return el
}

function MoonHorizonLayer({ map }: { map: MLMap }) {
  const t = useSkyClock(true)
  const markers = useRef<{ moon?: Marker; rise?: Marker; set?: Marker }>({})

  useEffect(() => {
    map.addSource(MOON_SRC, { type: 'geojson', data: empty() })
    map.addLayer({
      id: MOON_RISE,
      type: 'line',
      source: MOON_SRC,
      filter: ['==', ['get', 'part'], 'rise'],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#DDE3EA', 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 1.6, 6, 2.6], 'line-opacity': 0.85 },
    })
    map.addLayer({
      id: MOON_SET,
      type: 'line',
      source: MOON_SRC,
      filter: ['==', ['get', 'part'], 'set'],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#C8A252', 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 1.4, 6, 2.2], 'line-opacity': 0.75, 'line-dasharray': [2.2, 1.6] },
    })
    const m = markers.current
    return () => {
      for (const id of [MOON_RISE, MOON_SET]) if (map.getLayer(id)) map.removeLayer(id)
      if (map.getSource(MOON_SRC)) map.removeSource(MOON_SRC)
      m.moon?.remove()
      m.rise?.remove()
      m.set?.remove()
      markers.current = {}
    }
  }, [map])

  useEffect(() => {
    const date = new Date(t)
    const moon = subLunarPoint(date)
    const ring = moonHorizon(moon)
    ;(map.getSource(MOON_SRC) as GeoJSONSource | undefined)?.setData(ring)
    const m = markers.current
    const label = `Sub-lunar point: the Moon overhead at ${Math.abs(moon.lat).toFixed(1)}° ${moon.lat >= 0 ? 'N' : 'S'}, ${Math.abs(moon.lon).toFixed(1)}° ${moon.lon >= 0 ? 'E' : 'W'}. ${moon.phaseName}, ${Math.round(moon.illumination * 100)}% lit`
    const html = `${moonSvg(moon.phaseAngle, moon.illumination)}<span class="kl-sky-plate-text"><b>Sub-lunar point</b><i>${moon.phaseName} · ${Math.round(moon.illumination * 100)}%</i></span>`
    if (!m.moon) m.moon = new Marker({ element: plate('kl-moon-gp', html, label), anchor: 'left', offset: [-15, 0], opacityWhenCovered: '0' }).setLngLat([moon.lon, moon.lat]).addTo(map)
    else {
      m.moon.setLngLat([moon.lon, moon.lat])
      const node = m.moon.getElement()
      node.innerHTML = html
      node.setAttribute('aria-label', label)
      node.title = label
    }
    tag(m.moon.getElement(), { lat: moon.lat.toFixed(2), lon: moon.lon.toFixed(2), phase: moon.phaseName })
    for (const part of ['rise', 'set'] as const) {
      const f = ring.features.find((x) => x.properties?.part === `${part}-label`)
      if (!f || f.geometry.type !== 'Point') continue
      const [lon, lat] = f.geometry.coordinates as [number, number]
      const text = part === 'rise' ? '☾ Moonrise' : 'Moonset ☾'
      if (!m[part]) m[part] = new Marker({ element: plate(`kl-sky-tag kl-sky-tag-${part}`, text), opacityWhenCovered: '0' }).setLngLat([lon, lat]).addTo(map)
      else m[part]!.setLngLat([lon, lat])
    }
  }, [map, t])

  return null
}

function NightSkyLayer({ map }: { map: MLMap }) {
  const t = useSkyClock(true)
  const labels = useRef(new Map<string, Marker>())

  useEffect(() => {
    map.addSource(SKY_SRC, { type: 'geojson', data: empty() })
    map.addSource(SKY_STAR_SRC, { type: 'geojson', data: empty() })
    map.addLayer({
      id: SKY_CIRCLES,
      type: 'line',
      source: SKY_SRC,
      filter: ['in', ['get', 'kind'], ['literal', ['ecliptic', 'equator']]],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': ['match', ['get', 'kind'], 'ecliptic', '#E9C46A', '#8FB8D8'],
        'line-width': ['interpolate', ['linear'], ['zoom'], 1, 1.1, 6, 1.8],
        'line-opacity': 0.7,
        'line-dasharray': [3, 2.5],
      },
    })
    map.addLayer({
      id: SKY_FIG_GLOW,
      type: 'line',
      source: SKY_SRC,
      filter: ['==', ['get', 'kind'], 'figure'],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#BFD4FF', 'line-width': 6, 'line-opacity': 0.12, 'line-blur': 4 },
    })
    map.addLayer({
      id: SKY_FIG,
      type: 'line',
      source: SKY_SRC,
      filter: ['==', ['get', 'kind'], 'figure'],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#D8E4FA', 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 1.1, 6, 1.8], 'line-opacity': 0.75 },
    })
    map.addLayer({
      id: SKY_STARS,
      type: 'circle',
      source: SKY_STAR_SRC,
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['get', 'mag'], -1, 4.2, 1, 3, 2.5, 2, 4, 1.3],
        'circle-color': '#FFF6DA',
        'circle-blur': 0.2,
        'circle-stroke-color': '#BFD4FF',
        'circle-stroke-width': 0.6,
        'circle-stroke-opacity': 0.5,
      },
    })
    const ls = labels.current
    return () => {
      for (const id of [SKY_STARS, SKY_FIG, SKY_FIG_GLOW, SKY_CIRCLES]) if (map.getLayer(id)) map.removeLayer(id)
      for (const id of [SKY_SRC, SKY_STAR_SRC]) if (map.getSource(id)) map.removeSource(id)
      for (const m of ls.values()) m.remove()
      ls.clear()
    }
  }, [map])

  useEffect(() => {
    const sky = nightSky(new Date(t))
    ;(map.getSource(SKY_SRC) as GeoJSONSource | undefined)?.setData(sky.lines)
    ;(map.getSource(SKY_STAR_SRC) as GeoJSONSource | undefined)?.setData(sky.stars)
    map.getContainer().dataset.nightSkyFigures = String(sky.shown)
    const keep = new Set<string>()
    for (const l of sky.labels) {
      keep.add(l.id)
      const existing = labels.current.get(l.id)
      if (existing) existing.setLngLat([l.lon, l.lat])
      else {
        const node = plate(`kl-sky-tag kl-sky-tag-${l.kind}`, l.text)
        node.dataset.skyLabel = l.id
        labels.current.set(l.id, new Marker({ element: node, opacityWhenCovered: '0' }).setLngLat([l.lon, l.lat]).addTo(map))
      }
    }
    for (const [id, m] of labels.current) {
      if (keep.has(id)) continue
      m.remove()
      labels.current.delete(id)
    }
  }, [map, t])

  return null
}

export function GlobeCelestialLayer({ map }: { map: MLMap }) {
  const moon = useStore(moonArcOn)
  const night = useStore(nightSkyOn)
  return (
    <>
      {night && <NightSkyLayer map={map} />}
      {moon && <MoonHorizonLayer map={map} />}
    </>
  )
}
