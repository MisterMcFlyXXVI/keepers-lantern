import { persistedStore } from './persisted'

export type TextSize = 'standard' | 'large' | 'xl'
export type ReadingFont = 'serif' | 'sans'

export interface ReaderPrefs {
  size: TextSize
  font: ReadingFont
}

export const TEXT_SIZES: { id: TextSize; label: string; scale: number }[] = [
  { id: 'standard', label: 'Standard', scale: 1 },
  { id: 'large', label: 'Large', scale: 1.15 },
  { id: 'xl', label: 'Extra Large', scale: 1.3 },
]

const isPrefs = (v: unknown): v is ReaderPrefs =>
  !!v &&
  typeof v === 'object' &&
  TEXT_SIZES.some((s) => s.id === (v as ReaderPrefs).size) &&
  ['serif', 'sans'].includes((v as ReaderPrefs).font)

export const readerPrefs = persistedStore<ReaderPrefs>('kl.reader', { size: 'standard', font: 'serif' }, isPrefs)
