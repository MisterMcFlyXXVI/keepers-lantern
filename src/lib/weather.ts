import { fetchWithTimeout } from './net'
/**
 * Free, key-less weather sources.
 *
 * NASA GIBS: near-real-time VIIRS (NOAA-20) true-colour passes. Today's UTC date
 * fills in swath by swath through the day, so unflown areas are blank. Tiles
 * exist to zoom 9. Used only as the last fallback for live clouds.
 *
 * RainViewer: the public weather-maps.json lists radar frames from the past two
 * hours at 10-minute steps. It is free for personal and educational use with
 * attribution, it is rate-limited, and RainViewer has been reducing it, so every
 * failure here is handled quietly.
 */

export function gibsDate(now = new Date()): string {
  return now.toISOString().slice(0, 10)
}

export function gibsTrueColorTiles(date: string): string {
  return `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_NOAA20_CorrectedReflectance_TrueColor/default/${date}/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg`
}

export interface RadarFrame {
  time: number
  tiles: string
}

export async function fetchRadarFrames(): Promise<RadarFrame[]> {
  const res = await fetchWithTimeout('https://api.rainviewer.com/public/weather-maps.json', {
    cache: 'no-store',
    timeout: 10_000,
  })
  if (!res.ok) throw new Error(`RainViewer ${res.status}`)
  const json = (await res.json()) as { host?: string; radar?: { past?: { time: number; path: string }[] } }
  const host = json.host ?? 'https://tilecache.rainviewer.com'
  return (json.radar?.past ?? []).map((f) => ({
    time: f.time,
    // {size}/{z}/{x}/{y}/{colour scheme}/{smooth}_{snow}.png
    tiles: `${host}${f.path}/256/{z}/{x}/{y}/2/1_1.png`,
  }))
}

/** Exact date of a Wayback release, read from Esri's public release catalogue. */
export async function fetchWaybackReleaseDate(release: number): Promise<string | null> {
  try {
    const res = await fetchWithTimeout('https://s3-us-west-2.amazonaws.com/config.maptiles.arcgis.com/waybackconfig.json', {
      timeout: 10_000,
    })
    if (!res.ok) return null
    const json = (await res.json()) as Record<string, { itemTitle?: string }>
    const title = json[String(release)]?.itemTitle
    const m = title?.match(/\d{4}-\d{2}-\d{2}/)
    return m ? m[0] : null
  } catch {
    return null
  }
}
