import type { ErrorEvent, Map as MLMap, MapSourceDataEvent } from 'maplibre-gl'
import { useEffect, type CSSProperties } from 'react'
import { BUILTIN_STYLES } from '../data/maps/vintageGlobeSkins'
import { styleAntique } from '../lib/antique'
import { SKIN_ANCHOR, WIREFRAME_SOURCES } from '../lib/basemaps'
import type { WorldSkin } from '../lib/worldSkins'

const SOURCE = 'world-skin'
const INK_HALO = 'world-skin-ink-halo'
const INK = 'world-skin-ink'
/** From this zoom, antique-ink shorelines are laid over the chart so coasts stay crisp. */
const INK_ZOOM = 7
/** Where an annotation does not say, Allmaps is asked for tiles up to this zoom. */
const DEFAULT_MAXZOOM = 6

/** Wraps a Historic World Chart round the whole globe, over the base map and under every overlay. */
export function WorldSkinLayer({ map, skin, onFail }: { map: MLMap; skin: WorldSkin; onFail: (id: string) => void }) {
  useEffect(() => {
    map.addSource(SOURCE, {
      type: 'raster',
      tiles: [skin.tiles],
      tileSize: 256,
      bounds: skin.bounds,
      // Up to the scan's own resolution; MapLibre overzooms the last level beyond it.
      maxzoom: skin.maxzoom ?? DEFAULT_MAXZOOM,
      attribution: `World chart: ${skin.title} (${skin.archive}), georeferenced with <a href="https://allmaps.org" target="_blank" rel="noopener">Allmaps</a>`,
    })
    map.addLayer({ id: SOURCE, type: 'raster', source: SOURCE, paint: { 'raster-fade-duration': 150, 'raster-resampling': 'linear' } }, SKIN_ANCHOR)
    // Close in, a faint double stroke of antique ink along the coast: brass under, sepia over.
    const fade = (max: number) => ['interpolate', ['linear'], ['zoom'], INK_ZOOM - 0.5, 0, INK_ZOOM + 0.5, max] as unknown as number
    map.addLayer(
      {
        id: INK_HALO,
        type: 'line',
        source: WIREFRAME_SOURCES.coast,
        minzoom: INK_ZOOM - 0.5,
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: { 'line-color': '#C8A252', 'line-width': ['interpolate', ['linear'], ['zoom'], 7, 2.4, 12, 4], 'line-blur': 1.2, 'line-opacity': fade(0.22) },
      },
      SKIN_ANCHOR,
    )
    map.addLayer(
      {
        id: INK,
        type: 'line',
        source: WIREFRAME_SOURCES.coast,
        minzoom: INK_ZOOM - 0.5,
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: { 'line-color': '#3B2F1E', 'line-width': ['interpolate', ['linear'], ['zoom'], 7, 0.9, 12, 1.6], 'line-opacity': fade(0.5) },
      },
      SKIN_ANCHOR,
    )
    let errors = 0
    let loads = 0
    let failed = false
    const onError = (e: ErrorEvent) => {
      if ((e as { sourceId?: string }).sourceId !== SOURCE || failed) return
      if (++errors >= 4 && loads === 0) {
        failed = true
        onFail(skin.id)
      }
    }
    const onData = (e: MapSourceDataEvent) => {
      if (e.sourceId === SOURCE && e.tile) loads++
    }
    map.on('error', onError)
    map.on('sourcedata', onData)
    return () => {
      map.off('error', onError)
      map.off('sourcedata', onData)
      for (const id of [INK, INK_HALO, SOURCE]) if (map.getLayer(id)) map.removeLayer(id)
      if (map.getSource(SOURCE)) map.removeSource(SOURCE)
    }
  }, [map, skin, onFail])
  return null
}

/** The Cartographer's Plaque for a Historic World Chart skin. */
export function WorldSkinPlaque({ skin, onClose, style }: { skin: WorldSkin; onClose: () => void; style?: CSSProperties }) {
  return (
    <aside
      aria-label={`Cartographer’s Plaque: ${skin.title}`}
      data-plaque
      data-skin-plaque
      className="kl-plaque kl-glass absolute z-[12] flex flex-col gap-1 rounded-xl px-3.5 py-2.5"
      style={style}
    >
      <div className="flex items-start gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="kl-eyebrow truncate">Cartographer’s Plaque · World Chart</span>
          <span className="line-clamp-2 font-display text-[1.05rem] font-semibold leading-tight text-ink">{skin.title}</span>
          <span className="truncate font-mono text-[0.62rem] text-muted">
            {skin.gallery ? `${skin.gallery.cartographer} · ` : ''}
            {skin.year} · {skin.archive}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Unwrap the world chart"
          className="kl-touch kl-focus -mr-1.5 -mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full text-[1.1rem] text-muted hover:text-ink"
        >
          ×
        </button>
      </div>
    </aside>
  )
}

/** Draws the vintage globe in the chosen built-in period style (restored to the engraved globe on unmount). */
export function AntiqueStyleLayer({ map, styleId }: { map: MLMap; styleId: string }) {
  useEffect(() => {
    styleAntique(map, BUILTIN_STYLES[styleId] ?? null)
  }, [map, styleId])
  useEffect(() => () => styleAntique(map, null), [map])
  return null
}
