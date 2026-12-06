import { CURRENT_RELEASE } from '../data/releaseNotes'
import { memoryStore } from './persisted'

const SEEN_KEY = 'kl_seen_release_v1'

function read(): string | null {
  try {
    return localStorage.getItem(SEEN_KEY)
  } catch {
    return null
  }
}

/** The release version the visitor has seen (or been spared) the What's New card for. */
export const seenRelease = memoryStore<string | null>(read())

export function markReleaseSeen() {
  try {
    localStorage.setItem(SEEN_KEY, CURRENT_RELEASE.version)
  } catch {
    // Private mode: the card shows again next visit, which is harmless.
  }
  seenRelease.set(CURRENT_RELEASE.version)
}
