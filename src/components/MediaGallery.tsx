import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useModal } from '../lib/useModal'
import { fetchGallery, type GalleryQuery, type MediaItem } from '../utils/wikimediaGallery'

/**
 * Illustrated Plates & Photographs: pictures from Wikipedia and Wikimedia
 * Commons in a brass frame, each opening into a full-size view with its
 * caption, artist and licence. While it loads it shows a slim placeholder;
 * with nothing to show it disappears. A picture that will not load is
 * dropped from the set, so there is never a broken-image icon.
 */

type State = { key: string; items: MediaItem[] } | { key: string; failed: true } | null

export function MediaGallery({ query, title = 'Illustrated Plates & Photographs' }: { query: GalleryQuery | null; title?: string }) {
  const [state, setState] = useState<State>(null)
  const [attempt, setAttempt] = useState(0)
  // Broken plates and the open plate belong to one gallery; a new query starts afresh.
  const [brokenState, setBrokenState] = useState<{ key: string; set: Set<string> }>({ key: '', set: new Set() })
  const [openState, setOpenState] = useState<{ key: string; i: number } | null>(null)
  const key = query?.key ?? ''
  const broken = brokenState.key === key ? brokenState.set : new Set<string>()
  const open = openState?.key === key ? openState.i : null
  const setOpen = (i: number | null) => setOpenState(i === null ? null : { key, i })

  useEffect(() => {
    if (!query) return
    let live = true
    fetchGallery(query)
      .then((items) => live && setState({ key: query.key, items }))
      .catch(() => live && setState({ key: query.key, failed: true }))
    return () => {
      live = false
    }
    // The query object is rebuilt on each render; its key names it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt])

  if (!query) return null
  const done = state?.key === key
  if (!done) {
    return (
      <div aria-label="Gathering illustrations…" aria-busy="true" className="kl-plate-frame grid grid-cols-3 gap-1.5 p-1.5">
        {[0, 1, 2].map((i) => (
          <div key={i} className="aspect-[4/3] animate-pulse rounded bg-accent-soft/50" />
        ))}
      </div>
    )
  }
  if ('failed' in state) {
    return (
      <p className="flex flex-wrap items-center gap-3 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-faint">
        Pictures from Wikimedia could not be reached just now.
        <button
          type="button"
          onClick={() => {
            setState(null)
            setAttempt((n) => n + 1)
          }}
          className="kl-touch kl-focus rounded-full border border-line px-3 text-ink hover:bg-accent-soft"
        >
          ↻ Retry
        </button>
      </p>
    )
  }
  const items = state.items.filter((i) => !broken.has(i.key))
  if (!items.length) return null
  const drop = (k: string) => setBrokenState((b) => ({ key, set: new Set(b.key === key ? b.set : []).add(k) }))
  const [hero, ...rest] = items

  return (
    <section aria-label={title} className="flex flex-col gap-2">
      <span className="kl-eyebrow">{title}</span>
      <div className="kl-plate-frame flex flex-col gap-1.5 p-1.5">
        <Plate item={hero} onOpen={() => setOpen(0)} onBroken={drop} large />
        {rest.length > 0 && (
          <div className={`grid gap-1.5 ${rest.length === 1 ? 'grid-cols-1' : rest.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
            {rest.slice(0, 3).map((item, i) => (
              <Plate key={item.key} item={item} onOpen={() => setOpen(i + 1)} onBroken={drop} />
            ))}
          </div>
        )}
        {rest.length > 3 && (
          <Plate key={rest[3].key} item={rest[3]} onOpen={() => setOpen(4)} onBroken={drop} wide />
        )}
      </div>
      <p className="font-mono text-[0.58rem] uppercase tracking-[0.12em] text-faint">
        From Wikipedia &amp; Wikimedia Commons · tap a plate for its caption, artist and licence
      </p>
      {open !== null && items[open] && (
        <Lightbox items={items} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
      )}
    </section>
  )
}

function Plate({
  item,
  onOpen,
  onBroken,
  large,
  wide,
}: {
  item: MediaItem
  onOpen: () => void
  onBroken: (key: string) => void
  large?: boolean
  wide?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Enlarge: ${item.title}`}
      className={`kl-focus group relative block overflow-hidden rounded border border-[#8A6A35]/60 bg-[#05080E] ${
        large ? 'aspect-[16/10]' : wide ? 'aspect-[21/9]' : 'aspect-[4/3]'
      }`}
    >
      <img
        src={item.src}
        alt={item.caption ?? item.title}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        onError={() => onBroken(item.key)}
      />
      {large && (
        <span className="pointer-events-none absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/75 to-transparent px-2 pb-1.5 pt-5 text-left font-serif text-[0.82rem] italic text-[#F4EBD0]">
          {item.title}
        </span>
      )}
    </button>
  )
}

function Lightbox({ items, index, onIndex, onClose }: { items: MediaItem[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const item = items[index]
  const closeRef = useRef<HTMLButtonElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  // Traps Tab inside the lightbox and makes the page behind it inert; focus handling stays below.
  useModal(boxRef, true, { initialFocus: false, restoreFocus: false })
  const go = useCallback((d: number) => onIndex((index + d + items.length) % items.length), [index, items.length, onIndex])

  useEffect(() => {
    const back = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    return () => back?.focus?.()
  }, [])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      } else if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', key, true)
    return () => window.removeEventListener('keydown', key, true)
  }, [go, onClose])

  return createPortal(
    <div
      ref={boxRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={`Plate ${index + 1} of ${items.length}: ${item.title}`}
      className="fixed inset-0 z-[100] flex flex-col bg-[#03060B]/92 backdrop-blur-sm"
      onClick={onClose}
    >
      <div className="flex items-center justify-between gap-3 px-4 pt-[max(12px,env(safe-area-inset-top))]">
        <span className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-[#C9B27C]">
          Plate {index + 1} of {items.length}
        </span>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close the plate"
          className="kl-touch kl-focus inline-flex items-center justify-center rounded-full border border-[#8A6A35] px-3 font-mono text-[0.7rem] text-[#F4EBD0] hover:bg-white/10"
        >
          × Close
        </button>
      </div>
      <figure className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-4 py-3" onClick={(e) => e.stopPropagation()}>
        <div className="kl-plate-frame flex min-h-0 max-w-full items-center justify-center p-2">
          <img
            src={item.src}
            alt={item.caption ?? item.title}
            referrerPolicy="no-referrer"
            className="max-h-[62dvh] max-w-full rounded-sm object-contain"
          />
        </div>
        <figcaption className="flex max-w-2xl flex-col gap-1 text-center">
          <span className="font-display text-[1.15rem] font-semibold text-[#F4EBD0]">{item.title}</span>
          {item.caption && item.caption !== item.title && <span className="font-serif text-[0.95rem] italic text-[#D8CFB8]">{item.caption}</span>}
          <span className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-[#A89B7E]">
            {[item.artist, item.license].filter(Boolean).join(' · ') || 'See the file page for author and licence'}
            {' · '}
            <a href={item.pageUrl} target="_blank" rel="noopener noreferrer" className="kl-focus text-[#E9C46A] hover:underline">
              {item.from === 'commons' ? 'View on Wikimedia Commons →' : 'View the source →'}
            </a>
          </span>
        </figcaption>
      </figure>
      {items.length > 1 && (
        <div className="flex justify-center gap-3 pb-[max(14px,env(safe-area-inset-bottom))]" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => go(-1)}
            className="kl-touch kl-focus rounded-full border border-[#8A6A35] px-4 font-mono text-[0.66rem] uppercase tracking-[0.12em] text-[#F4EBD0] hover:bg-white/10"
          >
            ← Previous
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            className="kl-touch kl-focus rounded-full border border-[#8A6A35] px-4 font-mono text-[0.66rem] uppercase tracking-[0.12em] text-[#F4EBD0] hover:bg-white/10"
          >
            Next →
          </button>
        </div>
      )}
    </div>,
    document.body,
  )
}
