import { memoryStore, persistedStore } from './persisted'

/** The reader's earlier choice under the old key, carried over once. */
function earlierLightsChoice(): boolean {
  try {
    const raw = localStorage.getItem('kl.cityLights')
    return raw === 'false' ? false : true
  } catch {
    return true
  }
}

/** Populated Night Lights: on whenever Live Sunlight is on, unless switched off. */
export const cityLights = persistedStore<boolean>('kl_night_lights_enabled_v1', earlierLightsChoice(), (v): v is boolean => typeof v === 'boolean')

/** City Lights Glow: opacity of NASA's night-side lights, 0–100 %. A subtle 35 % by default. */
export const CITY_LIGHTS_DEFAULT_OPACITY = 35
export const cityLightsOpacity = persistedStore<number>(
  'kl_night_lights_opacity_v1',
  CITY_LIGHTS_DEFAULT_OPACITY,
  (v): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 100,
)

/** World Time Zones overlay. */
export const timeZonesOn = persistedStore<boolean>('kl.timeZones', false, (v): v is boolean => typeof v === 'boolean')

/**
 * The instant the sunlight is drawn for: null follows the live clock, a number
 * (ms since 1970) is a time picked on the Time-of-Day Scrubber. Not remembered
 * between visits: the globe always opens on the live sun.
 */
export const sunTime = memoryStore<number | null>(null)

/** The instant to draw: the scrubbed time, or now. */
export const sunInstant = () => sunTime.get() ?? Date.now()

export type LightsStatus = 'off' | 'loading' | 'ready' | 'unavailable'
/** Whether NASA's night-lights tiles are reaching this browser. */
export const lightsStatus = memoryStore<LightsStatus>('off')
