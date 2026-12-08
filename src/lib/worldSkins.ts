import { chartYear } from '../data/maps/historicCharts'
import { memoryStore } from './persisted'

/**
 * Historic World Charts: world maps georeferenced on Allmaps, wrapped round the
 * whole 3D globe as a Vintage Globe Skin. They are found by place, with Allmaps'
 * `?intersects=` query (src/utils/allmapsDiscovery.ts), and listed in the
 * Vintage Globe Gallery (src/lib/vintageSkins.ts).
 */

export const skinTiles = (id: string) => `https://allmaps.xyz/maps/${id}/{z}/{x}/{y}.png`

export interface WorldSkin {
  /** Allmaps map id (16 hex digits). */
  id: string
  title: string
  year: string
  archive: string
  tiles: string
  bounds: [number, number, number, number]
  /** Native zoom of the scan: tiles are asked for up to here and overzoomed beyond. */
  maxzoom?: number
  /** The map's IIIF Presentation Manifest, for its real title and date. */
  manifestId?: string
  /** Set for a Vintage Globe Gallery skin: its card, a credit line, and the built-in style drawn beneath. */
  gallery?: { id: string; cartographer: string; style: string }
}

/** The Historic World Chart wrapped round the globe now, if any. */
export const worldSkin = memoryStore<WorldSkin | null>(null)

/** The first year in a title, if it falls in the 15th to 19th centuries. */
export function periodYear(title: string): string | undefined {
  const y = chartYear(title)
  if (!y) return undefined
  const first = parseInt(y, 10)
  return first >= 1400 && first <= 1899 ? y : undefined
}
