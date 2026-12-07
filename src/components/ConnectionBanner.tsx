import { useEffect, useState } from 'react'
import { useStore } from '../lib/persisted'
import { relayStatus, serverRoutes } from '../lib/relay'
import { CloseIcon } from './icons'

/**
 * One quiet notice for the two states that used to look like broken buttons:
 * the browser is offline, or this address does not serve the /api live feeds
 * (a file, a static preview, a host without the server routes). It says what
 * still works rather than naming an error code.
 */
export function ConnectionBanner() {
  const routes = useStore(serverRoutes)
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine))
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    const up = () => {
      setOnline(true)
      setDismissed(false)
      void relayStatus()
    }
    const down = () => {
      setOnline(false)
      setDismissed(false)
    }
    window.addEventListener('online', up)
    window.addEventListener('offline', down)
    // Ask once, so a host without the server routes is known before a layer is tried.
    void relayStatus()
    return () => {
      window.removeEventListener('online', up)
      window.removeEventListener('offline', down)
    }
  }, [])

  const offline = !online
  const noRoutes = !offline && routes === 'missing'
  if (dismissed || (!offline && !noRoutes)) return null

  return (
    <div
      role="status"
      className="kl-glass fixed left-1/2 z-40 flex w-[min(94vw,560px)] -translate-x-1/2 items-center gap-2 rounded-xl py-2 pl-4 pr-1.5"
      style={{ bottom: 'calc(var(--kl-ded-h, 0px) + 12px)' }}
      data-connection-banner={offline ? 'offline' : 'no-routes'}
    >
      <p className="flex-1 font-serif text-[0.9rem] leading-snug text-ink">
        {offline
          ? 'You are offline. The map, the atlas entries and your Saved Treasures still work; the live feeds will come back when you reconnect.'
          : 'Live feeds (ships, aircraft, tides and NOAA wrecks) are not available at this address. The map, the atlas entries and your Saved Treasures still work.'}
      </p>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label={offline ? 'Dismiss the offline notice' : 'Dismiss the live feeds notice'}
        className="kl-touch kl-focus inline-flex shrink-0 items-center justify-center rounded-full text-muted hover:bg-accent-soft hover:text-ink"
      >
        <CloseIcon />
      </button>
    </div>
  )
}
