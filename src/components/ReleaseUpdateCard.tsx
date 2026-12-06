import { useCallback, useEffect, useRef, useState } from 'react'
import { CURRENT_RELEASE } from '../data/releaseNotes'
import { welcomed } from '../lib/welcome'

const SEEN_KEY = 'kl_seen_release_v1'
const CLOSE_MS = 220

function readSeen(): string | null {
  try {
    return localStorage.getItem(SEEN_KEY)
  } catch {
    return null
  }
}

function markSeen() {
  try {
    localStorage.setItem(SEEN_KEY, CURRENT_RELEASE.version)
  } catch {
    // Private mode: the card shows again next visit, which is harmless.
  }
}

/**
 * Whether to show the card on this visit, decided once at load. A brand-new
 * visitor gets the Welcome Aboard card instead: the release is marked seen at
 * once, so they never meet two cards in a row. A returning visitor (Welcome
 * already set aside) sees it when the saved version differs.
 */
function shouldShow(): boolean {
  if (readSeen() === CURRENT_RELEASE.version) return false
  if (!welcomed.get()) {
    markSeen()
    return false
  }
  return true
}

/** "What's New in the Atlas": the Ship's Log card for the current release. */
export function ReleaseUpdateCard() {
  const [open, setOpen] = useState(shouldShow)
  const [closing, setClosing] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)

  const closingRef = useRef(false)
  const close = useCallback(() => {
    if (closingRef.current) return
    closingRef.current = true
    markSeen()
    setClosing(true)
    window.setTimeout(() => setOpen(false), CLOSE_MS)
  }, [])

  useEffect(() => {
    if (!open) return
    buttonRef.current?.focus({ preventScroll: true })
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        close()
      }
    }
    window.addEventListener('keydown', key, true)
    return () => window.removeEventListener('keydown', key, true)
  }, [open, close])

  if (!open) return null
  const r = CURRENT_RELEASE
  return (
    <div
      className={`fixed inset-0 z-[90] flex items-center justify-center bg-[#03060B]/70 px-3 backdrop-blur-[3px] transition-opacity duration-200 ${closing ? 'opacity-0' : 'opacity-100'}`}
      style={{ paddingTop: 'max(12px, env(safe-area-inset-top))', paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}
      onClick={close}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="kl-release-title"
        onClick={(e) => e.stopPropagation()}
        className={`relative flex w-full max-w-[460px] flex-col overflow-hidden rounded-2xl border border-[#C8A252]/70 bg-[#0B131E] text-[#EFE6D2] shadow-[0_24px_60px_rgba(0,0,0,0.55),inset_0_0_0_1px_rgba(200,162,82,0.18)] transition-transform duration-200 ${closing ? 'scale-[0.97]' : 'scale-100'}`}
        style={{ maxHeight: '85dvh' }}
      >
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-full text-[1.1rem] text-[#C8A252] hover:bg-[#C8A252]/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C8A252]"
        >
          ✕
        </button>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-2 pt-5 sm:px-7 sm:pt-6">
          <span className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-[#C8A252]">What’s New in the Atlas</span>
          <h2 id="kl-release-title" className="mt-1.5 pr-8 font-display text-[1.5rem] font-semibold leading-tight text-[#F4EFE6] sm:text-[1.7rem]">
            {r.title}
          </h2>
          <p className="mt-1 font-mono text-[0.66rem] uppercase tracking-[0.12em] text-[#C8A252]/75">
            Ship’s Log · {r.date} · v{r.version}
          </p>
          <ul className="mt-4 flex flex-col gap-3 border-t border-[#C8A252]/30 pt-4">
            {r.highlights.map((h) => (
              <li key={h.lead} className="flex gap-3">
                <span aria-hidden="true" className="mt-[0.3rem] text-[0.7rem] text-[#C8A252]">◆</span>
                <p className="font-serif text-[1rem] leading-snug text-[#E6DCC6]">
                  <strong className="font-semibold text-[#F4EFE6]">{h.lead}:</strong> {h.text}
                </p>
              </li>
            ))}
          </ul>
        </div>
        <div className="shrink-0 border-t border-[#C8A252]/25 px-5 py-4 sm:px-7">
          <button
            ref={buttonRef}
            type="button"
            onClick={close}
            className="min-h-[46px] w-full rounded-full bg-[#C8A252] px-5 font-mono text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-[#0B131E] transition-colors hover:bg-[#D8B566] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A252]"
          >
            Continue to the Atlas
          </button>
        </div>
      </section>
    </div>
  )
}
