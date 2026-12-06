import type { Map as MLMap, PaddingOptions } from 'maplibre-gl'
import { memoryStore } from './persisted'

/** The globe, for components (such as a reading) that move the camera themselves. */
export const mapHandle = memoryStore<MLMap | null>(null)

export type FrameSnap = 'peek' | 'half' | 'full'

/** A reading's request to move the phone's sheet (the desktop drawer ignores it). */
export const sheetRequest = memoryStore<{ snap: FrameSnap; n: number } | null>(null)

let framePad: ((snap?: FrameSnap) => PaddingOptions) | null = null

/** The app registers how much of the globe the reading panel covers. */
export function setFramePadding(fn: (snap?: FrameSnap) => PaddingOptions) {
  framePad = fn
}

/** Camera padding that keeps a framed feature clear of the reading panel (at the given sheet height). */
export function framePadding(snap?: FrameSnap): PaddingOptions {
  return framePad?.(snap) ?? { top: 0, bottom: 0, left: 0, right: 0 }
}

/** Lowers the phone's sheet so the globe shows, and returns the padding to frame something with. */
export function revealGlobe(): PaddingOptions {
  sheetRequest.set({ snap: 'peek', n: Date.now() })
  return framePadding('peek')
}
