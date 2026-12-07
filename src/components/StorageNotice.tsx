import { dismissStorageNotice, useStorageNotice } from '../lib/persisted'
import { CloseIcon } from './icons'

/**
 * A quiet one-off notice for when the browser refuses to save (storage full, or
 * blocked in a private window). The app keeps working; changes last until the tab closes.
 */
export function StorageNotice() {
  const show = useStorageNotice()
  if (!show) return null
  return (
    <div
      role="status"
      className="kl-glass fixed left-1/2 z-40 flex w-[min(92vw,420px)] -translate-x-1/2 items-center gap-2 rounded-xl py-1.5 pl-4 pr-1.5"
      style={{ top: 'calc(max(12px, env(safe-area-inset-top)) + 64px)' }}
      data-storage-notice
    >
      <p className="flex-1 font-serif text-[0.88rem] leading-snug text-ink">
        Could not save locally (storage full or restricted). Your changes will last until you close this tab.
      </p>
      <button
        type="button"
        onClick={dismissStorageNotice}
        aria-label="Dismiss the storage notice"
        className="kl-touch kl-focus inline-flex shrink-0 items-center justify-center rounded-full text-muted hover:bg-accent-soft hover:text-ink"
      >
        <CloseIcon />
      </button>
    </div>
  )
}
