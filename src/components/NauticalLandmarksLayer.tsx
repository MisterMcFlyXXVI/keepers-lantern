import type { GeoJSONSource, Map as MLMap } from 'maplibre-gl'
import { useEffect, useRef, useSyncExternalStore } from 'react'
import { prepareCoast } from '../lib/landLookup'
import { OSM_LANDMARK_BUNDLED, OSM_LANDMARK_PIN, registerOsmLoader } from '../lib/osmHit'
import type { ViewState } from '../lib/overpass'
import type { Selection } from '../state'
import { LANDMARK_RANK, landmarkKind, worldLandmarks, type LandmarkKind } from '../utils/globalNauticalLandmarks'
import { addAtlasLayer } from '../lib/basemaps'

registerOsmLoader('landmark', worldLandmarks)

/**
 * Nautical Landmarks & Ports on the globe: brass-and-slate pins drawn on the
 * map canvas (anchor, bastion star, lock gate, hazard diamond, strait, lightship),
 * with name labels set in the page's own type. Labels are placed most important
 * first and any that would overlap one already placed is left out, so the chart
 * stays legible as more come into view.
 */

const SRC = 'osm-landmarks'
const SELECTED = 'osm-landmarks-selected'
/** Bundled landmarks are labelled from this zoom. */
const LABEL_BUNDLED = 3.5
/** Labels for forts, hazards, straits and lightships from this zoom; harbours and locks from LABEL_ALL. */
const LABEL_MAIN = 8
const LABEL_ALL = 9.5
const MAX_LABELS = 60

const GLYPH: Record<LandmarkKind, string> = {
  // An anchor.
  harbour:
    '<circle cx="16" cy="8.6" r="2.2" fill="none"/><path d="M16 10.8v13.4M11.5 13.4h9M8.8 18.6c.6 3.8 3.6 5.8 7.2 5.8s6.6-2 7.2-5.8M8.8 18.6l-1.6 1.8M8.8 18.6l2.2.9M23.2 18.6l1.6 1.8M23.2 18.6l-2.2.9"/>',
  // A bastioned star fort.
  fort: '<path d="M16 5.5l2.6 5.2 5.8-1.2-1.6 5.6 4.3 3.9-5.6 1.7.2 5.8-5.7-2.5-5.7 2.5.2-5.8-5.6-1.7 4.3-3.9-1.6-5.6 5.8 1.2z" fill="var(--g)" fill-opacity=".22"/><circle cx="16" cy="16.4" r="2.2"/>',
  // A ship canal: straight banks with a hull between them.
  canal: '<path d="M8 6v20M24 6v20"/><path d="M16 9.5c2 1.6 2.6 4 2.6 6.5v6.5h-5.2V16c0-2.5.6-4.9 2.6-6.5z" fill="var(--g)" fill-opacity=".22"/>',
  // Mitre lock gates over water.
  lock: '<path d="M8.5 8v16M23.5 8v16M8.5 11l7.5 5 7.5-5M8.5 15l7.5 5 7.5-5"/><path d="M7 25.5c1.5-1 3-1 4.5 0s3 1 4.5 0 3-1 4.5 0 3 1 4.5 0" opacity=".75"/>',
  // A lightship: hull, mast and a lantern at the masthead.
  lightship:
    '<path d="M6.5 19.5h19l-2.6 4.6H9.1z"/><path d="M16 19.5V9.5M12.5 19.5v-4h7v4"/><circle cx="16" cy="7.6" r="2" fill="var(--g)"/>',
  // A danger diamond with a cross.
  hazard: '<path d="M16 5.5l10.5 10.5L16 26.5 5.5 16z" fill="var(--g)" fill-opacity=".18"/><path d="M16 11.5v9M11.5 16h9"/>',
  // Two shores and the water between.
  strait: '<path d="M7 9c3 2.5 3 11.5 0 14M25 9c-3 2.5-3 11.5 0 14"/><path d="M12.5 13.5c1.2-.8 2.3-.8 3.5 0s2.3.8 3.5 0M12.5 18.5c1.2-.8 2.3-.8 3.5 0s2.3.8 3.5 0" opacity=".8"/>',
}

const RING: Record<LandmarkKind, string> = {
  harbour: '#E9C46A',
  fort: '#D9B062',
  lock: '#9FB3C8',
  canal: '#8FB8D8',
  lightship: '#F4C95D',
  hazard: '#E0866A',
  strait: '#7FC8B8',
}

function iconSvg(kind: LandmarkKind) {
  const c = RING[kind]
  return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 32 32">
  <circle cx="16" cy="16" r="14.6" fill="#0B131E" fill-opacity=".9" stroke="${c}" stroke-width="1.5"/>
  <circle cx="16" cy="16" r="12.4" fill="none" stroke="${c}" stroke-width=".5" opacity=".55"/>
  <g style="--g:${c}" fill="none" stroke="${c}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${GLYPH[kind].replace(/var\(--g\)/g, c)}</g>
</svg>`
}

const iconId = (k: LandmarkKind) => `kl-landmark-${k}`

async function addIcons(map: MLMap) {
  await Promise.all(
    (Object.keys(GLYPH) as LandmarkKind[]).map(async (k) => {
      if (map.hasImage(iconId(k))) return
      const img = new Image(64, 64)
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(iconSvg(k))}`
      await img.decode()
      if (!map.hasImage(iconId(k))) map.addImage(iconId(k), img, { pixelRatio: 2 })
    }),
  )
}

function viewOf(map: MLMap): ViewState {
  const b = map.getBounds()
  const c = map.getCenter()
  return { bounds: [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()], center: [c.lng, c.lat], zoom: map.getZoom() }
}

interface Props {
  map: MLMap
  on: boolean
  selection: Selection | null
}

export function NauticalLandmarksLayer({ map, on, selection }: Props) {
  const version = useSyncExternalStore(worldLandmarks.subscribe, worldLandmarks.version)
  const labelsRef = useRef<HTMLDivElement | null>(null)
  const relabel = useRef<() => void>(() => {})

  // ---- layers and labels, once per map -------------------------------------------
  useEffect(() => {
    let disposed = false
    map.addSource(SRC, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } })
    map.addSource(SELECTED, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } })
    addAtlasLayer(map, {
      id: SELECTED,
      type: 'circle',
      source: SELECTED,
      paint: {
        'circle-radius': 16,
        'circle-color': 'rgba(0,0,0,0)',
        'circle-stroke-color': '#E9C46A',
        'circle-stroke-width': 2,
        'circle-pitch-alignment': 'map',
      },
    })
    void addIcons(map).then(() => {
      if (disposed || map.getLayer(OSM_LANDMARK_PIN)) return
      // The bundled forts, dockyards and canals: at every zoom, sized down for the whole globe.
      addAtlasLayer(map, {
        id: OSM_LANDMARK_BUNDLED,
        type: 'symbol',
        source: SRC,
        filter: ['==', ['get', 'b'], true],
        layout: {
          'icon-image': ['concat', 'kl-landmark-', ['get', 'k']],
          'icon-size': ['interpolate', ['linear'], ['zoom'], 1, 0.4, 4, 0.55, 7, 0.68, 10, 0.88, 14, 1],
          'icon-allow-overlap': false,
          'icon-padding': 1,
          'symbol-sort-key': ['get', 'rank'],
        },
      })
      addAtlasLayer(map, {
        id: OSM_LANDMARK_PIN,
        type: 'symbol',
        source: SRC,
        filter: ['!=', ['get', 'b'], true],
        minzoom: 6.5,
        layout: {
          'icon-image': ['concat', 'kl-landmark-', ['get', 'k']],
          'icon-size': ['interpolate', ['linear'], ['zoom'], 7, 0.62, 10, 0.86, 14, 1],
          'icon-allow-overlap': false,
          'icon-padding': 1,
          'symbol-sort-key': ['get', 'rank'],
        },
        paint: { 'icon-opacity': ['interpolate', ['linear'], ['zoom'], 6.5, 0, 7, 1] },
      })
      relabel.current()
    })

    const box = document.createElement('div')
    box.className = 'kl-landmark-labels'
    box.setAttribute('aria-hidden', 'true')
    map.getContainer().appendChild(box)
    labelsRef.current = box
    const nodes = new Map<string, HTMLSpanElement>()

    const place = () => {
      if (!map.getLayer(OSM_LANDMARK_PIN) || !map.getLayer(OSM_LANDMARK_BUNDLED) || box.style.display === 'none') {
        for (const n of nodes.values()) n.style.display = 'none'
        return
      }
      const zoom = map.getZoom()
      const rendered = zoom >= LABEL_BUNDLED ? map.queryRenderedFeatures({ layers: [OSM_LANDMARK_BUNDLED, OSM_LANDMARK_PIN] }) : []
      const seen = new Set<string>()
      const candidates = rendered
        .filter((f) => {
          const id = f.properties?.id as string
          if (!id || seen.has(id)) return false
          seen.add(id)
          if (f.properties?.b) return true
          if (zoom < LABEL_MAIN) return false
          return zoom >= LABEL_ALL || (f.properties?.rank as number) <= 3
        })
        .sort((a, b) => (a.properties!.rank as number) - (b.properties!.rank as number))
      const placed: [number, number, number, number][] = []
      const shown = new Set<string>()
      const { width, height } = map.getContainer().getBoundingClientRect()
      for (const f of candidates) {
        if (shown.size >= MAX_LABELS) break
        const id = f.properties!.id as string
        const name = f.properties!.name as string
        const [lon, lat] = (f.geometry as GeoJSON.Point).coordinates
        const p = map.project([lon, lat])
        const w = Math.min(180, 14 + name.length * 6.6)
        const r: [number, number, number, number] = [p.x + 12, p.y - 9, p.x + 12 + w, p.y + 9]
        if (r[0] < 0 || r[2] > width || r[1] < 0 || r[3] > height) continue
        if (placed.some((q) => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1])) continue
        placed.push(r)
        shown.add(id)
        let n = nodes.get(id)
        if (!n) {
          n = document.createElement('span')
          n.className = 'kl-landmark-label'
          n.textContent = name
          box.appendChild(n)
          nodes.set(id, n)
        }
        n.style.display = ''
        n.style.transform = `translate(${Math.round(r[0])}px, ${Math.round(r[1])}px)`
      }
      for (const [id, n] of nodes) {
        if (shown.has(id)) continue
        if (nodes.size > 200) {
          n.remove()
          nodes.delete(id)
        } else n.style.display = 'none'
      }
    }

    // Labels follow the map at most every 80 ms while it moves, and once more when it stops.
    let last = 0
    let timer = 0
    const schedule = () => {
      const now = performance.now()
      window.clearTimeout(timer)
      if (now - last > 80) {
        last = now
        place()
      }
      timer = window.setTimeout(() => {
        last = performance.now()
        place()
      }, 90)
    }
    relabel.current = schedule
    map.on('move', schedule)
    map.on('idle', schedule)
    // New landmarks arriving while the camera rests are labelled once drawn, without waiting for the map to go idle.
    const onData = (e: { sourceId?: string; isSourceLoaded?: boolean }) => {
      if (e.sourceId === SRC && e.isSourceLoaded) window.setTimeout(schedule, 120)
    }
    map.on('sourcedata', onData)

    const enter = () => (map.getCanvas().style.cursor = 'pointer')
    const leave = () => (map.getCanvas().style.cursor = '')
    for (const id of [OSM_LANDMARK_PIN, OSM_LANDMARK_BUNDLED]) {
      map.on('mouseenter', id, enter)
      map.on('mouseleave', id, leave)
    }

    return () => {
      disposed = true
      window.clearTimeout(timer)
      map.off('move', schedule)
      map.off('idle', schedule)
      map.off('sourcedata', onData)
      for (const id of [OSM_LANDMARK_PIN, OSM_LANDMARK_BUNDLED]) {
        map.off('mouseenter', id, enter)
        map.off('mouseleave', id, leave)
      }
      box.remove()
      labelsRef.current = null
      for (const id of [OSM_LANDMARK_PIN, OSM_LANDMARK_BUNDLED, SELECTED]) if (map.getLayer(id)) map.removeLayer(id)
      for (const id of [SRC, SELECTED]) if (map.getSource(id)) map.removeSource(id)
    }
  }, [map])

  // ---- asking for data -----------------------------------------------------------------
  useEffect(() => {
    worldLandmarks.setEnabled(on)
    if (labelsRef.current) labelsRef.current.style.display = on ? '' : 'none'
    if (!on) {
      relabel.current()
      return
    }
    let live = true
    const ask = () => worldLandmarks.request(viewOf(map))
    // The coastline index decides which forts face the sea; build it first.
    void prepareCoast().then(() => live && ask())
    map.on('moveend', ask)
    return () => {
      live = false
      map.off('moveend', ask)
    }
  }, [map, on])

  // ---- loaded features to the globe ------------------------------------------------------
  useEffect(() => {
    const list = on ? worldLandmarks.features() : []
    ;(map.getSource(SRC) as GeoJSONSource | undefined)?.setData({
      type: 'FeatureCollection',
      features: list.flatMap((f) => {
        const k = landmarkKind(f.tags)
        if (!k) return []
        return [
          {
            type: 'Feature' as const,
            properties: { id: f.id, name: f.name ?? '', k, b: f.tags['kl:bundled'] === 'yes', rank: LANDMARK_RANK[k] - (f.tags.wikipedia || f.tags.wikidata ? 0.5 : 0) },
            geometry: { type: 'Point' as const, coordinates: [f.lon, f.lat] },
          },
        ]
      }),
    })
    // Labels once the new pins have been drawn.
    map.once('idle', () => relabel.current())
  }, [map, on, version])

  useEffect(() => {
    const sel = selection?.kind === 'osm' && selection.layer === 'landmark' ? selection : null
    ;(map.getSource(SELECTED) as GeoJSONSource | undefined)?.setData({
      type: 'FeatureCollection',
      features: sel ? [{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [sel.lng, sel.lat] } }] : [],
    })
  }, [map, selection])

  return null
}
