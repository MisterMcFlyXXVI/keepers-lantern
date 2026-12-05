/**
 * Reads a typed position. Accepts, for example:
 *   35.22, -75.52        35.22 -75.52
 *   35.22N 75.52W        35.22° N, 75.52° W     N35.22 W75.52
 *   35°13'12"N 75°31'12"W                     35 13.2 N 075 31.2 W
 * Returns null for anything that is not clearly a latitude and a longitude.
 */
export function parseCoordinates(input: string): { lat: number; lon: number } | null {
  const s = input
    .trim()
    .toUpperCase()
    .replace(/[°º˚]/g, ' ')
    .replace(/[′’']/g, ' ')
    .replace(/[″”"]/g, ' ')
    .replace(/\s+/g, ' ')
  if (!s || s.length > 60) return null

  // A plain decimal pair.
  const pair = s.match(/^([+-]?\d{1,3}(?:\.\d+)?)\s*[, ;]\s*([+-]?\d{1,3}(?:\.\d+)?)$/)
  if (pair) return valid(Number(pair[1]), Number(pair[2]))

  // Degrees [minutes [seconds]], with the hemisphere letter after each half or before it.
  const num = String.raw`(\d{1,3}(?:\.\d+)?)(?:\s+(\d{1,2}(?:\.\d+)?))?(?:\s+(\d{1,2}(?:\.\d+)?))?`
  const forms = [
    new RegExp(`^${num}\\s*([NSEW])\\s*[,;]?\\s*${num}\\s*([NSEW])$`),
    new RegExp(`^([NSEW])\\s*${num}\\s*[,;]?\\s*([NSEW])\\s*${num}$`),
  ]
  for (const [i, re] of forms.entries()) {
    const m = s.match(re)
    if (!m) continue
    const g = i === 0 ? [m[4], m[1], m[2], m[3], m[8], m[5], m[6], m[7]] : [m[1], m[2], m[3], m[4], m[5], m[6], m[7], m[8]]
    const a = read(g[0], g[1], g[2], g[3])
    const b = read(g[4], g[5], g[6], g[7])
    if (!a || !b) return null
    const isLat = (h: string) => h === 'N' || h === 'S'
    if (isLat(a.hemi) === isLat(b.hemi)) return null
    return isLat(a.hemi) ? valid(a.v, b.v) : valid(b.v, a.v)
  }
  return null
}

function read(hemi: string, d: string, mi?: string, se?: string) {
  const min = mi ? Number(mi) : 0
  const sec = se ? Number(se) : 0
  if (min >= 60 || sec >= 60) return null
  const v = Number(d) + min / 60 + sec / 3600
  return { hemi, v: hemi === 'S' || hemi === 'W' ? -v : v }
}

function valid(lat: number, lon: number) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null
  return { lat, lon }
}
