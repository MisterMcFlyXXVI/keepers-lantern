import { persistedStore } from './persisted'

/** Populated Night Lights: on whenever Live Sunlight is on, unless switched off. */
export const cityLights = persistedStore<boolean>('kl.cityLights', true, (v): v is boolean => typeof v === 'boolean')

/** World Time Zones overlay. */
export const timeZonesOn = persistedStore<boolean>('kl.timeZones', false, (v): v is boolean => typeof v === 'boolean')

/**
 * The instant the sunlight is drawn for: null follows the live clock, a number
 * (ms since 1970) is a time picked on the Time-of-Day Scrubber. Not remembered
 * between visits: the globe always opens on the live sun.
 */
function memoryStore<T>(initial: T) {
  let value = initial
  const listeners = new Set<() => void>()
  return {
    get: () => value,
    set(next: T) {
      if (Object.is(next, value)) return
      value = next
      for (const l of listeners) l()
    },
    subscribe(fn: () => void) {
      listeners.add(fn)
      return () => void listeners.delete(fn)
    },
  }
}

export const sunTime = memoryStore<number | null>(null)

/** The instant to draw: the scrubbed time, or now. */
export const sunInstant = () => sunTime.get() ?? Date.now()

export type LightsStatus = 'off' | 'loading' | 'ready' | 'unavailable'
/** Whether NASA's night-lights tiles are reaching this browser. */
export const lightsStatus = memoryStore<LightsStatus>('off')
