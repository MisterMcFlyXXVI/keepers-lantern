import type { MaritimePoi, MythTradition } from '../data/maritimeLandmarks'
import { persistedStore } from './persisted'

/** The Myths & Sea Legends tradition pill: all, or one tradition. Remembered. */
export type MythFilter = 'all' | MythTradition

const FILTERS: MythFilter[] = ['all', 'greek', 'norse', 'polynesian', 'eastern', 'phantom']

export const mythFilter = persistedStore<MythFilter>('kl.mythTradition', 'all', (v): v is MythFilter => typeof v === 'string' && (FILTERS as string[]).includes(v))

/** Whether a myth entry shows under the pill. */
export const inMythFilter = (m: Pick<MaritimePoi, 'myth'>, f: MythFilter) => f === 'all' || m.myth?.tradition === f
