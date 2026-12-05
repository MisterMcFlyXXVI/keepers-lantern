import type { ReactNode } from 'react'
import { useStore } from '../lib/persisted'
import { readerPrefs, TEXT_SIZES } from '../lib/readerPrefs'

/** Applies the reader's chosen text size and typeface to the drawer's contents. */
export function ReadingFrame({ children }: { children: ReactNode }) {
  const prefs = useStore(readerPrefs)
  const scale = TEXT_SIZES.find((s) => s.id === prefs.size)?.scale ?? 1
  return (
    <div className={`kl-reading ${prefs.font === 'sans' ? 'kl-reading-sans' : ''}`} data-size={prefs.size} style={{ zoom: scale }}>
      {children}
    </div>
  )
}
