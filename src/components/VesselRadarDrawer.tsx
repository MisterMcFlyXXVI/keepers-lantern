import { useEffect, useMemo, useRef, useState } from 'react'
import { aisSettings, feedBadge, NO_COVERAGE_TEXT, streamPlan, type AisProvider } from '../lib/aisSettings'
import { useStore } from '../lib/persisted'
import { useModal } from '../lib/useModal'
import { searchVessels, VESSEL_CATEGORY_LABEL, vesselCategory, vesselStore, type Vessel, type VesselCategory } from '../lib/vessels'
import type { ShipStatus } from './LiveShipsLayer'

/**
 * The Vessel Radar Console: which feed is live and how many ships it carries,
 * a search over every vessel on the radar (name, MMSI, destination or type),
 * a Follow button that keeps the globe on a moving ship, and the reader's own
 * AIS feed settings, saved only in this browser.
 */

interface Props {
  status: ShipStatus | null
  shipsOn: boolean
  setShipsOn: (on: boolean) => void
  followId: string | null
  onFollow: (v: Vessel | null) => void
  onOpen: (v: Vessel) => void
  onClose: () => void
  compact: boolean
}

const CATS: (VesselCategory | 'all')[] = ['all', 'cargo', 'tanker', 'passenger', 'sailing', 'research', 'tug', 'fishing', 'other']
const pill = 'kl-focus min-h-[44px] shrink-0 whitespace-nowrap rounded-full px-3 font-mono text-[0.6rem] uppercase tracking-[0.1em] transition-colors'
const small = 'kl-touch kl-focus rounded-full border border-line px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft disabled:opacity-40'

function streamLine(s: ShipStatus | null): string {
  if (!s?.on) return 'The radar is off.'
  const name = s.provider === 'aisstream' ? 'AISStream' : 'OpenWaters'
  if (s.stream === 'unavailable') return s.streamNote ? `${name}: ${s.streamNote}.` : `${name} is not answering; trying again in two minutes. Ships already heard stay for 15 minutes.`
  if (!s.zoomedIn) return `Zoom in to ${s.minZoom}+ to open the ${name} stream for the area in view.`
  if (s.stream === 'connecting') return `Opening ${name} for a ${s.windowDeg}° window…`
  if (s.stream === 'open' || s.stream === 'live')
    return `${name} ${s.stream === 'live' ? 'streaming' : 'listening on'} a ${s.windowDeg}° window${s.keySource === 'browser' ? ' with your key' : s.keySource === 'site' ? '' : ' (open feed)'}. Ships heard are kept for 15 minutes.`
  return ''
}

const age = (t: number) => {
  const m = Math.round((Date.now() - t) / 60_000)
  return m < 1 ? 'now' : m < 60 ? `${m} min ago` : `${Math.round(m / 60)} h ago`
}

export function VesselRadarDrawer({ status, shipsOn, setShipsOn, followId, onFollow, onOpen, onClose, compact }: Props) {
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState<VesselCategory | 'all'>('all')
  // A busy stream changes the store many times a second: the list refreshes every 1.5 s.
  const [fleet, setFleet] = useState(() => vesselStore.all())
  useEffect(() => {
    const t = window.setInterval(() => setFleet(vesselStore.all()), 1500)
    return () => window.clearInterval(t)
  }, [])
  const results = useMemo(() => searchVessels(query, cat, 60, fleet), [query, cat, fleet])
  const total = fleet.length
  const panelRef = useRef<HTMLElement>(null)
  // Focus moves in on open, Tab stays inside, and focus goes back on close. The map stays
  // usable beside the console, so the page is not made inert.
  useModal(panelRef, true, { inertOutside: false })

  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [onClose])

  const followed = followId ? vesselStore.get(followId) : undefined
  const badge = feedBadge(status)
  const live = (status?.total ?? 0) > 0

  return (
    <aside
      ref={panelRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Vessel Radar Console"
      className={`kl-glass fixed z-40 flex flex-col overflow-hidden ${
        compact ? 'inset-x-2 bottom-2 top-[18dvh] rounded-2xl' : 'bottom-4 left-4 top-[92px] w-[400px] rounded-2xl'
      }`}
    >
      <header className="flex items-center justify-between gap-2 border-b border-hairline px-4 py-2.5">
        <div className="flex min-w-0 flex-col">
          <span className="kl-eyebrow">Live Vessel Radar</span>
          <h2 className="font-display text-[1.25rem] font-semibold leading-tight text-ink">Radar Console</h2>
        </div>
        <button type="button" onClick={onClose} aria-label="Close the radar console" className="kl-touch kl-focus -mr-2 rounded-full px-2 text-[1.3rem] text-muted hover:text-ink">
          ×
        </button>
      </header>

      <div className="flex flex-col gap-2 border-b border-hairline px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            data-testid="feed-badge"
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[0.62rem] uppercase tracking-[0.1em] ${
              live ? 'border-[#5FB37C] text-[#8FD3A6]' : 'border-line text-muted'
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${live ? 'animate-pulse bg-[#5FB37C]' : 'bg-[#9FB3C8]'}`} aria-hidden="true" />
            {badge}
          </span>
          {shipsOn && (
            <span className="font-mono text-[0.66rem] tabular-nums text-faint" aria-live="polite" data-in-view={status?.inView ?? 0}>
              {(status?.inView ?? 0).toLocaleString()} in view
            </span>
          )}
        </div>
        {shipsOn && status?.coverage === 'none' && (
          <p role="status" data-coverage="none" className="rounded-lg border border-line px-3 py-2 font-serif text-[0.92rem] italic leading-snug text-muted">
            {NO_COVERAGE_TEXT}
          </p>
        )}
        {shipsOn ? (
          <p className="font-mono text-[0.64rem] leading-relaxed text-faint">
            {streamLine(status)}
            {status?.digitraffic === 'unavailable' ? ' The Baltic feed (Digitraffic) is offline.' : ''}
          </p>
        ) : (
          <button type="button" onClick={() => setShipsOn(true)} className={`${small} self-start border-accent`}>
            Turn on the radar
          </button>
        )}
        {followed && (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-accent px-2.5 py-1.5">
            <span className="min-w-0 truncate font-serif text-[0.92rem] text-ink">
              Following <strong>{followed.name}</strong>
            </span>
            <button type="button" onClick={() => onFollow(null)} className={small}>
              Stop
            </button>
          </div>
        )}
      </div>

      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex flex-col gap-2 px-4 pt-3">
          <label className="flex flex-col gap-1">
            <span className="kl-eyebrow">Search active vessels</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ship name, MMSI, destination or type"
              aria-label="Search active vessels by name, MMSI, destination or type"
              className="kl-focus min-h-[44px] rounded-lg border border-line bg-transparent px-3 font-serif text-[0.98rem] text-ink placeholder:text-faint"
            />
          </label>
          <div role="radiogroup" aria-label="Vessel type" className="kl-no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
            {CATS.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={cat === c}
                onClick={() => setCat(c)}
                className={`${pill} ${cat === c ? 'bg-[#D9B062] text-[#1A140C]' : 'border border-line text-muted hover:bg-accent-soft hover:text-ink'}`}
              >
                {c === 'all' ? 'All' : VESSEL_CATEGORY_LABEL[c]}
              </button>
            ))}
          </div>
          <p className="font-mono text-[0.6rem] text-faint">
            {results.length === 60 ? 'First 60' : results.length} of {total.toLocaleString()} on the radar
            {cat === 'research' ? ' · research ships are recognised by name' : ''}
          </p>
        </div>
        <ul className="min-h-[168px] flex-1 overflow-y-auto overscroll-contain px-2 pb-2" aria-label="Vessels">
          {results.map((v) => {
            const following = v.id === followId
            return (
              <li key={v.id} className="flex items-center gap-1 rounded-lg px-2 hover:bg-accent-soft">
                <button type="button" onClick={() => onOpen(v)} className="kl-focus flex min-h-[48px] min-w-0 flex-1 flex-col justify-center text-left">
                  <span className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#E9C46A]" aria-hidden="true" />
                    <span className="truncate font-serif text-[0.95rem] text-ink">{v.name}</span>
                  </span>
                  <span className="truncate font-mono text-[0.6rem] text-faint">
                    {[
                      VESSEL_CATEGORY_LABEL[vesselCategory(v)],
                      v.mmsi ? `MMSI ${v.mmsi}` : null,
                      v.destination ? `→ ${v.destination}` : null,
                      v.sog !== undefined ? `${v.sog.toFixed(1)} kn` : null,
                      age(v.time),
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </button>
                <button
                  type="button"
                  aria-pressed={following}
                  aria-label={`${following ? 'Stop following' : 'Follow'} ${v.name}`}
                  onClick={() => onFollow(following ? null : v)}
                  className={`${small} shrink-0 ${following ? 'border-accent bg-accent-soft' : ''}`}
                >
                  {following ? 'Following' : 'Follow'}
                </button>
              </li>
            )
          })}
          {shipsOn && results.length === 0 && (
            <li className="px-2 py-4 font-serif text-[0.95rem] italic text-muted">No vessel on the radar matches that.</li>
          )}
        </ul>
      </div>

      <FeedSettings />
    </aside>
  )
}

function FeedSettings() {
  const s = useStore(aisSettings)
  const plan = streamPlan(s)
  const [ow, setOw] = useState('')
  const [ais, setAis] = useState('')
  const [saved, setSaved] = useState<string | null>(null)
  const save = (patch: Partial<typeof s>, note: string) => {
    aisSettings.set((v) => ({ ...v, ...patch }))
    setSaved(note)
  }
  const field = 'kl-focus min-h-[44px] min-w-0 flex-1 rounded-lg border border-line bg-transparent px-3 font-mono text-[0.78rem] text-ink placeholder:text-faint'
  const providers: { id: AisProvider; label: string }[] = [
    { id: 'auto', label: 'Automatic' },
    { id: 'openwaters', label: 'OpenWaters' },
    { id: 'aisstream', label: 'AISStream' },
  ]
  return (
    <details className="shrink-0 border-t border-hairline px-4 py-2 [&[open]]:max-h-[36dvh] [&[open]]:overflow-y-auto">
      <summary className="kl-focus flex min-h-[44px] cursor-pointer items-center justify-between font-mono text-[0.64rem] uppercase tracking-[0.12em] text-ink">
        AIS feed settings
        <span className="normal-case tracking-normal text-faint">
          {plan.provider === 'aisstream' ? 'AISStream' : 'OpenWaters'}
          {plan.keySource === 'browser' ? ' · your key' : plan.keySource === 'site' ? ' · site token' : ' · open feed'}
        </span>
      </summary>
      <div className="flex flex-col gap-3 pb-2 pt-1">
        <div role="radiogroup" aria-label="AIS stream" className="flex gap-1">
          {providers.map((p) => (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={s.provider === p.id}
              onClick={() => save({ provider: p.id }, `Stream set to ${p.label}`)}
              className={`${pill} ${s.provider === p.id ? 'bg-[#D9B062] text-[#1A140C]' : 'border border-line text-muted hover:bg-accent-soft'}`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <form
          className="flex flex-col gap-1"
          onSubmit={(e) => {
            e.preventDefault()
            if (!ais.trim()) return
            save({ aisstreamKey: ais.trim() }, 'AISStream key saved')
            setAis('')
          }}
        >
          <label htmlFor="kl-aisstream-key" className="kl-eyebrow">
            AISStream.io API key {s.aisstreamKey ? '· saved' : ''}
          </label>
          <div className="flex gap-1.5">
            <input
              id="kl-aisstream-key"
              type="password"
              autoComplete="off"
              spellCheck={false}
              value={ais}
              onChange={(e) => setAis(e.target.value)}
              placeholder={s.aisstreamKey ? 'Paste a new key to replace it' : 'Paste your key'}
              className={field}
            />
            <button type="submit" disabled={!ais.trim()} className={small}>
              Save
            </button>
            {s.aisstreamKey && (
              <button type="button" onClick={() => save({ aisstreamKey: '' }, 'AISStream key removed')} className={small}>
                Remove
              </button>
            )}
          </div>
          <span className="font-mono text-[0.58rem] leading-relaxed text-faint">
            Free keys at{' '}
            <a href="https://aisstream.io" target="_blank" rel="noopener noreferrer" className="kl-focus text-accent hover:underline">
              aisstream.io
            </a>
            . Streams the whole view from zoom 3.
          </span>
        </form>

        <form
          className="flex flex-col gap-1"
          onSubmit={(e) => {
            e.preventDefault()
            if (!ow.trim()) return
            save({ openwatersToken: ow.trim() }, 'OpenWaters token saved')
            setOw('')
          }}
        >
          <label htmlFor="kl-openwaters-token" className="kl-eyebrow">
            OpenWaters AIS token {s.openwatersToken ? '· saved' : ''}
          </label>
          <div className="flex gap-1.5">
            <input
              id="kl-openwaters-token"
              type="password"
              autoComplete="off"
              spellCheck={false}
              value={ow}
              onChange={(e) => setOw(e.target.value)}
              placeholder={s.openwatersToken ? 'Paste a new token to replace it' : 'Paste your token'}
              className={field}
            />
            <button type="submit" disabled={!ow.trim()} className={small}>
              Save
            </button>
            {s.openwatersToken && (
              <button type="button" onClick={() => save({ openwatersToken: '' }, 'OpenWaters token removed')} className={small}>
                Remove
              </button>
            )}
          </div>
          <span className="font-mono text-[0.58rem] leading-relaxed text-faint">
            Overrides the site’s own token. With a token OpenWaters streams the view up to 18° × 18° from zoom 3.5; without one, a 4° × 4° window.
          </span>
        </form>

        <p className="font-serif text-[0.82rem] italic leading-relaxed text-muted">
          Keys are kept only in this browser and sent only to the service they belong to. Anyone using this browser
          could read them, so use a key you can replace.
        </p>
        {saved && (
          <p role="status" className="font-mono text-[0.6rem] uppercase tracking-[0.12em] text-accent">
            {saved}
          </p>
        )}
      </div>
    </details>
  )
}
