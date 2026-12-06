import { useEffect, useState } from 'react'
import { fetchConditions, type Conditions } from '../lib/marineWeather'

export type WeatherState = { state: 'loading' } | { state: 'ok'; c: Conditions } | { state: 'error' }

/** Open-Meteo's current conditions and 48-hour outlook for a position. */
export function useConditions(lat: number, lon: number): WeatherState {
  const key = `${lat.toFixed(2)},${lon.toFixed(2)}`
  const [result, setResult] = useState<{ key: string; value: WeatherState } | null>(null)
  useEffect(() => {
    const ctrl = new AbortController()
    fetchConditions(lat, lon, ctrl.signal)
      .then((c) => setResult({ key, value: { state: 'ok', c } }))
      .catch((e: unknown) => {
        if ((e as Error)?.name !== 'AbortError') setResult({ key, value: { state: 'error' } })
      })
    return () => ctrl.abort()
  }, [lat, lon, key])
  return result?.key === key ? result.value : { state: 'loading' }
}
