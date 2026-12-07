import type { OverlaySetting } from '../state'
import { memoryStore, persistedStore } from './persisted'

/**
 * Stores for the Live Scientific Overlays that are not part of WeatherState:
 * sea-surface temperature, and the opacity and live sampling of the currents.
 */

const isSetting = (v: unknown): v is OverlaySetting =>
  !!v && typeof v === 'object' && typeof (v as OverlaySetting).on === 'boolean' && typeof (v as OverlaySetting).opacity === 'number'

export const sstOverlay = persistedStore<OverlaySetting>('kl.sst', { on: false, opacity: 0.7 }, isSetting)
export type TempUnit = 'C' | 'F'
export const sstUnit = persistedStore<TempUnit>('kl.sst.unit', 'C', (v): v is TempUnit => v === 'C' || v === 'F')

/** Opacity of the Ocean Currents streamlines, 0–1. */
export const currentsOpacity = persistedStore<number>('kl.currents.opacity', 0.9, (v): v is number => typeof v === 'number' && v >= 0 && v <= 1)
/** Live Open-Meteo Marine sampling over the bundled streamlines. */
export const liveCurrentsOn = persistedStore<boolean>('kl.currents.live', true, (v): v is boolean => typeof v === 'boolean')

export type FeedStatus = { state: 'off' } | { state: 'loading' } | { state: 'ready'; detail: string } | { state: 'unavailable'; detail: string }
export const sstStatus = memoryStore<FeedStatus>({ state: 'off' })
export const liveCurrentsStatus = memoryStore<FeedStatus>({ state: 'off' })
/** OpenSeaMap seamarks: loading, ready, failing, or waiting for zoom 5. */
export const seamarkStatus = memoryStore<FeedStatus>({ state: 'off' })

/** Bumped by a "Try again" button: the layer that reads it starts its fetch afresh. */
export const sstRetry = memoryStore<number>(0)
export const liveCurrentsRetry = memoryStore<number>(0)

export const cToF = (c: number) => (c * 9) / 5 + 32

/** OpenWeatherMap wind and pressure maps, drawn through the server relay (needs OWM_KEY there). */
export const windOverlay = persistedStore<OverlaySetting>('kl.owm.wind', { on: false, opacity: 0.7 }, isSetting)
export const pressureOverlay = persistedStore<OverlaySetting>('kl.owm.pressure', { on: false, opacity: 0.6 }, isSetting)
export const windStatus = memoryStore<FeedStatus>({ state: 'off' })
export const pressureStatus = memoryStore<FeedStatus>({ state: 'off' })

/** Ocean Color & Chlorophyll-a from NASA GIBS. */
export const chlorophyllOverlay = persistedStore<OverlaySetting>('kl.chlorophyll', { on: false, opacity: 0.75 }, isSetting)
export const chlorophyllStatus = memoryStore<FeedStatus>({ state: 'off' })
export const chlorophyllRetry = memoryStore<number>(0)
