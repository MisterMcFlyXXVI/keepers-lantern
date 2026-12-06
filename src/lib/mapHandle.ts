import type { Map as MLMap } from 'maplibre-gl'
import { memoryStore } from './persisted'

/** The globe, for components (such as a reading) that move the camera themselves. */
export const mapHandle = memoryStore<MLMap | null>(null)
