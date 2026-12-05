import { persistedStore } from './persisted'

/** Set once the visitor has read or set aside the welcome card. */
export const welcomed = persistedStore<boolean>('kl.welcomed', false, (v): v is boolean => typeof v === 'boolean')

export const dismissWelcome = () => welcomed.set(true)
