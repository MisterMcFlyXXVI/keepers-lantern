import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { ambience } from '../lib/ambience'
import { Toggle } from './Toggle'
import { saveTreasure, toggleTreasure, treasureKey, treasures } from '../lib/treasures'
import { useStore } from '../lib/persisted'
import { readerPrefs, TEXT_SIZES } from '../lib/readerPrefs'
import type { Selection } from '../state'
import { ChestIcon, StarIcon, TextSizeIcon } from './icons'

const iconButton =
  'kl-touch kl-focus inline-flex items-center justify-center rounded-full text-muted transition-colors hover:bg-accent-soft hover:text-ink'

/** Text size and typeface for the reading drawer, remembered in this browser. */
export function ReaderSettings() {
  const prefs = useStore(readerPrefs)
  const ambienceOn = useSyncExternalStore(ambience.subscribe, ambience.get)
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: PointerEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false)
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
      <button type="button" aria-label="Reading comfort: text size, typeface and ambience" aria-expanded={open} onClick={() => setOpen((o) => !o)} className={`${iconButton} ${open ? 'bg-accent-soft text-ink' : ''}`}>
        <TextSizeIcon />
      </button>
      {open && (
        <div className="kl-glass absolute right-0 top-[calc(100%+6px)] z-40 flex w-[260px] flex-col gap-3 rounded-xl p-3 shadow-xl">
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
          {ambience.supported() && (
            <div className="-mx-1 flex flex-col gap-1 border-t border-hairline pt-2">
              <Toggle label="Coastal Ambience" hint="Surf & a distant foghorn" checked={ambienceOn} onChange={(v) => ambience.set(v)} />
              <p className="px-2 font-serif text-[0.8rem] italic leading-snug text-faint">Synthesised in your browser. No sound files are downloaded.</p>
            </div>
          )}
        </div>
      )}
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
    </section>
  )
}
