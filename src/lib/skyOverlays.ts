import { memoryStore, persistedStore } from './persisted'

/** Globe sky overlays (Weather & Sky Overlays): the Moon's horizon ring, and the night sky laid on the ground. */
export const moonArcOn = persistedStore<boolean>('kl.moonArc', false, (v): v is boolean => typeof v === 'boolean')
export const nightSkyOn = persistedStore<boolean>('kl.nightSky', false, (v): v is boolean => typeof v === 'boolean')

/** The selection key of a guided-tour stop whose reading should open on the event's own night (Historical Sky). */
export const historicalSkyRequest = memoryStore<string | null>(null)
