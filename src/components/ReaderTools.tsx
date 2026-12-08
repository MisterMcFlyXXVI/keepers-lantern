import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { CHANNELS, ambience, bellsName, lastBells, mixer, ringShipsBell, setLevel, watchName } from '../utils/coastalAudio'
import { Toggle } from './Toggle'
import { saveTreasure, toggleTreasure, treasureKey, treasures } from '../lib/treasures'
import { useStore } from '../lib/persisted'
import { readerPrefs, TEXT_SIZES } from '../lib/readerPrefs'
import type { Selection } from '../state'
import { BellIcon, ChestIcon, PrinterIcon, StarIcon, TextSizeIcon } from './icons'
import { storiesReady } from '../lib/stories'

const iconButton =
  'kl-touch kl-focus inline-flex items-center justify-center rounded-full text-muted transition-colors hover:bg-accent-soft hover:text-ink'

/** Text size and typeface for the reading drawer, remembered in this browser. */
export function ReaderSettings() {
  const prefs = useStore(readerPrefs)
  const ambienceOn = useSyncExternalStore(ambience.subscribe, ambience.get)
  const [open, setOpen] = useState(false)
  const [place, setPlace] = useState<{ upward: boolean; maxH: number; edge: number; right: number }>({ upward: false, maxH: 640, edge: 0, right: 0 })
  const ref = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: PointerEvent) => {
      const t = e.target as Node
      if (!ref.current?.contains(t) && !panel.current?.contains(t)) setOpen(false)
    }
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('pointerdown', close)
    window.addEventListener('keydown', esc)
    return () => {
      window.removeEventListener('pointerdown', close)
      window.removeEventListener('keydown', esc)
    }
  }, [open])
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-label="Reading comfort: text size, typeface and ambience" aria-expanded={open} onClick={(e) => {
          // Open toward the larger free space (upward from a phone sheet low on the screen), and no taller than it.
          const r = e.currentTarget.getBoundingClientRect()
          // The dedication bar along the foot of the screen covers what lies under it.
          const ded = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kl-ded-h')) || 0
          const below = window.innerHeight - r.bottom - 16 - ded
          // …and the notch at the top.
          const probe = document.createElement('div')
          probe.style.cssText = 'position:fixed;top:0;padding-top:env(safe-area-inset-top,0px);visibility:hidden'
          document.body.appendChild(probe)
          const notch = parseFloat(getComputedStyle(probe).paddingTop) || 0
          probe.remove()
          const above = r.top - 16 - notch
          const upward = below < 420 && above > below
          setPlace({
            upward,
            maxH: Math.max(220, Math.min(640, upward ? above : below)),
            edge: upward ? window.innerHeight - r.top + 6 : r.bottom + 6,
            right: Math.max(8, window.innerWidth - r.right),
          })
          setOpen((o) => !o)
        }} className={`${iconButton} ${open ? 'bg-accent-soft text-ink' : ''}`}>
        <TextSizeIcon />
      </button>
      {open &&
        createPortal(
        <div
          ref={panel}
          className="kl-glass fixed z-[60] flex w-[280px] flex-col gap-3 overflow-y-auto overscroll-contain rounded-xl p-3 shadow-xl"
          // On the body, so a phone sheet's clipping cannot cut it off.
          style={{ maxHeight: place.maxH, right: place.right, ...(place.upward ? { bottom: place.edge } : { top: place.edge }) }}
          data-reader-settings
        >
          <div role="radiogroup" aria-label="Text size" className="flex flex-col gap-1">
            <span className="kl-eyebrow px-1">Text size</span>
            {TEXT_SIZES.map((s) => (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={prefs.size === s.id}
                onClick={() => readerPrefs.set((p) => ({ ...p, size: s.id }))}
                className={`kl-touch kl-focus flex items-center justify-between rounded-lg px-3 text-left ${prefs.size === s.id ? 'bg-accent-soft text-ink' : 'text-muted hover:bg-accent-soft'}`}
              >
                <span className="font-serif" style={{ fontSize: `${s.scale}rem` }}>
                  {s.label}
                </span>
                {prefs.size === s.id && <span className="font-mono text-[0.7rem] text-accent">●</span>}
              </button>
            ))}
          </div>
          <div role="radiogroup" aria-label="Typeface" className="flex flex-col gap-1">
            <span className="kl-eyebrow px-1">Typeface</span>
            <div className="grid grid-cols-2 gap-1 rounded-full border border-line p-1">
              {(
                [
                  ['serif', 'Serif'],
                  ['sans', 'Sans-serif'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={prefs.font === id}
                  onClick={() => readerPrefs.set((p) => ({ ...p, font: id }))}
                  className={`kl-touch kl-focus rounded-full px-2 text-[0.95rem] ${id === 'serif' ? 'font-serif' : 'font-sans'} ${
                    prefs.font === id ? 'bg-accent text-on-accent' : 'text-ink hover:bg-accent-soft'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          {ambience.supported() && <SoundscapeMixer on={ambienceOn} />}
        </div>,
        document.body,
      )}
    </div>
  )
}

/** The Nautical Watch Soundscape: on/off, four channel faders and the ship's bell. */
function SoundscapeMixer({ on }: { on: boolean }) {
  const m = useStore(mixer)
  const rung = useSyncExternalStore(ambience.subscribe, lastBells)
  const [now, setNow] = useState(() => new Date())
  return (
    <div className="-mx-1 flex flex-col gap-2 border-t border-hairline pt-2" data-soundscape>
      <Toggle label="Coastal Ambience" hint="The Nautical Watch soundscape" checked={on} onChange={(v) => ambience.set(v)} />
      <div className={`flex flex-col gap-2 px-2 ${on ? '' : 'opacity-60'}`} role="group" aria-label="Soundscape mixer">
        {CHANNELS.map((c) => (
          <label key={c.id} className="flex flex-col gap-0.5">
            <span className="flex items-baseline justify-between gap-2">
              <span className="font-serif text-[0.92rem] text-ink">{c.label}</span>
              <span className="font-mono text-[0.6rem] tabular-nums text-faint">{Math.round(m[c.id] * 100)}%</span>
            </span>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={Math.round(m[c.id] * 100)}
              onChange={(e) => setLevel(c.id, Number(e.target.value) / 100)}
              aria-label={`${c.label} volume`}
              aria-describedby={`kl-mix-${c.id}`}
              className="kl-range"
              style={{ '--kl-fill': `${m[c.id] * 100}%` } as React.CSSProperties}
              data-channel={c.id}
            />
            <span id={`kl-mix-${c.id}`} className="font-serif text-[0.75rem] italic text-faint">
              {c.hint}
            </span>
          </label>
        ))}
        <label className="flex items-center gap-2 font-serif text-[0.88rem] text-ink">
          <input
            type="checkbox"
            checked={m.watchBells}
            onChange={(e) => mixer.set((x) => ({ ...x, watchBells: e.target.checked }))}
            className="kl-focus h-4 w-4 accent-[#B08A47]"
          />
          Strike the watch on the half-hour
        </label>
        <button
          type="button"
          onClick={() => {
            setNow(new Date())
            ringShipsBell()
          }}
          className="kl-touch kl-focus inline-flex items-center justify-center gap-2 rounded-full border border-[#B08A47] px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft"
        >
          <span aria-hidden="true" className="text-[#E2BF6E]">
            <BellIcon />
          </span>
          Ring Ship’s Bell
        </button>
        <p className="font-serif text-[0.78rem] italic leading-snug text-faint" aria-live="polite" data-bells-rung={rung?.n ?? ''}>
          {rung ? `${bellsName(rung.n)} in ${watchName(now)}.` : 'Rung in pairs: one bell each half-hour into a watch, up to eight bells at its end.'}
        </p>
        <p className="font-serif text-[0.75rem] italic leading-snug text-faint">Synthesised in your browser. No sound files are downloaded.</p>
      </div>
    </div>
  )
}

/** The brass chest in the control bar: opens Saved Treasures, with a count badge. */
export function TreasuresButton({ open, onToggle, bordered }: { open: boolean; onToggle: () => void; bordered?: boolean }) {
  const count = Object.keys(useStore(treasures)).length
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={open}
      aria-label={`Saved Treasures (${count} ${count === 1 ? 'treasure' : 'treasures'})`}
      title="Saved Treasures"
      className={`kl-touch kl-focus relative inline-flex items-center justify-center rounded-full transition-colors ${
        bordered ? 'border' : ''
      } ${open ? 'border-accent bg-accent-soft text-accent' : 'border-[#C8A252]/60 text-[#D9B062] hover:bg-accent-soft'}`}
    >
      <ChestIcon />
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent px-1 font-mono text-[0.58rem] font-medium text-on-accent ring-2 ring-[var(--kl-bg,#0B131E)]">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </button>
  )
}

/** "Save Treasure" / "Saved in Treasures": in the header of every reading. */
export function SaveTreasureButton({ selection, compact }: { selection: Selection; compact?: boolean }) {
  const saved = !!useStore(treasures)[treasureKey(selection)]
  return (
    <button
      type="button"
      aria-pressed={saved}
      onClick={() => toggleTreasure(selection)}
      title={saved ? 'Saved in Treasures (press to remove)' : 'Save this place to your Treasures'}
      className={`kl-touch kl-focus inline-flex items-center gap-1.5 rounded-full border px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] transition-colors ${
        saved ? 'border-accent bg-accent-soft text-accent' : 'border-line text-ink hover:bg-accent-soft'
      }`}
    >
      <StarIcon filled={saved} />
      <span className="whitespace-nowrap">{saved ? (compact ? 'Saved' : 'Saved in Treasures') : compact ? 'Save' : 'Save Treasure'}</span>
    </button>
  )
}

/** "Print / Save Dossier": a printer-friendly almanac page for one place or a collection. */
export function PrintDossierButton({ selections, label = 'Print / Save Dossier', heading }: { selections: Selection[]; label?: string; heading?: string }) {
  return (
    <button
      type="button"
      disabled={!selections.length}
      onClick={() => void Promise.all([import('../utils/printDossier'), storiesReady()]).then(([m]) => m.openDossier(selections, heading))}
      className="kl-touch kl-focus inline-flex items-center gap-2 rounded-full border border-[#B08A47] px-4 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft disabled:opacity-35"
    >
      <span aria-hidden="true" className="text-[#E2BF6E]">
        <PrinterIcon />
      </span>
      {label}
    </button>
  )
}

/** The reader's own note on this place, kept with its Saved Treasure. */
export function KeeperNote({ selection }: { selection: Selection }) {
  const key = treasureKey(selection)
  const saved = useStore(treasures)[key]
  const [draft, setDraft] = useState(saved?.notes ?? '')
  const [shownKey, setShownKey] = useState(key)
  if (shownKey !== key) {
    setShownKey(key)
    setDraft(saved?.notes ?? '')
  }
  const dirty = draft !== (saved?.notes ?? '')
  // Writing a note keeps the place in your Treasures.
  const save = () => saveTreasure(selection, { notes: draft.trim() })
  return (
    <section className="flex flex-col gap-2 border-t border-hairline pt-5" aria-label="Keeper’s note">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-display text-[1.45rem] font-semibold leading-tight text-ink">Keeper’s Note</h3>
        <SaveTreasureButton selection={selection} compact />
      </div>
      <textarea
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => dirty && save()}
        rows={3}
        placeholder="Your own reading notes on this place. Saved with it in your Treasures."
        aria-label="Your note on this place"
        className="kl-focus w-full resize-y rounded-lg border border-line bg-transparent px-3 py-2 font-serif text-[1rem] leading-relaxed text-ink placeholder:italic placeholder:text-faint"
      />
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[0.62rem] text-faint" aria-live="polite">
          {dirty ? 'Unsaved' : saved?.notes ? 'Saved with your Treasure' : saved ? 'Saved in Treasures' : ''}
        </span>
        <button
          type="button"
          onClick={save}
          disabled={!dirty}
          className="kl-touch kl-focus rounded-full border border-line px-4 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft disabled:opacity-35"
        >
          Save note
        </button>
      </div>
      <div className="flex flex-col items-start gap-1 pt-2">
        <PrintDossierButton selections={[selection]} />
        <span className="font-serif text-[0.8rem] italic text-faint">A clean almanac page with the history, particulars, live sky, cloud and tide, and your note.</span>
      </div>
    </section>
  )
}
