import type { HistoricChart } from '../data/historicCharts'
import { fetchAllmapsMeta } from './allmaps'
import { fetchWithTimeout } from './net'

/**
 * Checks each Time-Travel Chart before it is offered: its Allmaps annotation must
 * load and give an extent, and one real tile from the middle of the chart must come
 * back as an image. A chart that fails is left off the list for this visit, so the
 * globe never shows an empty or broken layer.
 */
export type ChartHealth = 'checking' | 'ok' | 'failed'

const R = 6378137
const mercX = (lon: number) => (lon * Math.PI * R) / 180
const mercY = (lat: number) => R * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360))

/** The tile at the centre of the bounds, at a zoom where one tile roughly spans the chart. */
function centreTile([w, s, e, n]: [number, number, number, number]) {
  const span = Math.max(e - w, (n - s) * 1.5, 0.001)
  const z = Math.min(14, Math.max(2, Math.floor(Math.log2(360 / span))))
  const lon = (w + e) / 2
  const lat = (s + n) / 2
  const k = 2 ** z
  const x = Math.floor(((lon + 180) / 360) * k)
  const rad = (lat * Math.PI) / 180
  const y = Math.floor(((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * k)
  return { z, x, y }
}

function tileUrl(template: string, { z, x, y }: { z: number; x: number; y: number }) {
  const size = (2 * Math.PI * R) / 2 ** z
  const minX = -Math.PI * R + x * size
  const maxY = Math.PI * R - y * size
  const bbox = [minX, maxY - size, minX + size, maxY].map((v) => v.toFixed(2)).join(',')
  return template.replace('{z}', String(z)).replace('{x}', String(x)).replace('{y}', String(y)).replace('{bbox-epsg-3857}', bbox)
}

async function tileLoads(chart: HistoricChart, bounds: [number, number, number, number]): Promise<boolean> {
  try {
    const res = await fetchWithTimeout(tileUrl(chart.tiles, centreTile(bounds)), { timeout: 15_000 })
    if (!res.ok) return false
    // ArcGIS reports some failures as a 200 with a JSON body.
    const type = res.headers.get('content-type') ?? ''
    return type === '' || type.startsWith('image/')
  } catch {
    return false
  }
}

export async function checkChart(chart: HistoricChart): Promise<ChartHealth> {
  let bounds = chart.bounds
  if (chart.allmapsId) bounds ??= (await fetchAllmapsMeta(chart.allmapsId)).bounds
  if (!bounds || !bounds.every(Number.isFinite)) return 'failed'
  return (await tileLoads(chart, bounds)) ? 'ok' : 'failed'
}

// Exported for tests.
export const _internal = { centreTile, tileUrl, mercX, mercY }
