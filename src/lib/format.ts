/** 51.5074 → 51° 30.44′ N  (degrees + decimal minutes, the navigator’s habit). */
export function formatDM(value: number, axis: 'lat' | 'lon'): string {
  const hemi = axis === 'lat' ? (value >= 0 ? 'N' : 'S') : value >= 0 ? 'E' : 'W'
  const abs = Math.abs(value)
  let deg = Math.floor(abs)
  let min = (abs - deg) * 60
  if (Number(min.toFixed(2)) >= 60) {
    deg += 1
    min = 0
  }
  const width = axis === 'lat' ? 2 : 3
  return `${String(deg).padStart(width, '0')}° ${min.toFixed(2).padStart(5, '0')}′ ${hemi}`
}

/** Degrees, minutes, seconds. */
export function formatDMS(value: number, axis: 'lat' | 'lon'): string {
  const hemi = axis === 'lat' ? (value >= 0 ? 'N' : 'S') : value >= 0 ? 'E' : 'W'
  const totalSeconds = Math.round(Math.abs(value) * 3600 * 10) / 10
  const deg = Math.floor(totalSeconds / 3600)
  const min = Math.floor((totalSeconds - deg * 3600) / 60)
  const sec = totalSeconds - deg * 3600 - min * 60
  return `${deg}° ${String(min).padStart(2, '0')}′ ${sec.toFixed(1).padStart(4, '0')}″ ${hemi}`
}

export function formatAzimuth(az: number): string {
  return `${az.toFixed(1).padStart(5, '0')}°`
}

export function formatSigned(value: number, digits = 1): string {
  const s = value.toFixed(digits)
  return value >= 0 ? `+${s}°` : `−${s.slice(1)}°`
}

const POINTS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']
export function compassPoint(az: number): string {
  return POINTS[Math.round((((az % 360) + 360) % 360) / 22.5) % 16]
}
