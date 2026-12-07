import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { CURRENT_RELEASE } from '../data/releaseNotes'
import {
  detectPlatform,
  dismissInstallBanner,
  installBannerDismissed,
  installedNow,
  installGuideOpen,
  installPrompt,
  isMobileDevice,
  isStandalone,
  promptInstall,
  type InstallPlatform,
} from '../lib/installApp'
import { useStore } from '../lib/persisted'
import { useModal } from '../lib/useModal'
import { seenRelease } from '../lib/releaseState'
import { welcomed } from '../lib/welcome'

const NAVY = '#0B131E'
const BRASS = '#C8A252'

/* ------------------------------------------------------------ icons
 * Drawn to match the real browser buttons, at 1em so they sit in a line of text. */

const iconProps = { width: '1.25em', height: '1.25em', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const

/** Safari's Share: a square open at the top with an arrow rising out of it. */
const ShareIcon = () => (
  <svg {...iconProps}>
    <path d="M8 9H6.5A1.5 1.5 0 0 0 5 10.5v9A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 17.5 9H16" />
    <path d="M12 14V3M8.5 6.5 12 3l3.5 3.5" />
  </svg>
)
/** "Add to Home Screen": a plus in a rounded square. */
const AddSquareIcon = () => (
  <svg {...iconProps}>
    <rect x="4" y="4" width="16" height="16" rx="3.5" />
    <path d="M12 8.5v7M8.5 12h7" />
  </svg>
)
/** Safari's More (⋯), where Share lives in the compact tab bar. */
const MoreIcon = () => (
  <svg {...iconProps}>
    <circle cx="12" cy="12" r="9" />
    <circle cx="8" cy="12" r="0.6" fill="currentColor" />
    <circle cx="12" cy="12" r="0.6" fill="currentColor" />
    <circle cx="16" cy="12" r="0.6" fill="currentColor" />
  </svg>
)
/** Chrome's menu (⋮). */
const KebabIcon = () => (
  <svg {...iconProps} strokeWidth={0} fill="currentColor">
    <circle cx="12" cy="5" r="2" />
    <circle cx="12" cy="12" r="2" />
    <circle cx="12" cy="19" r="2" />
  </svg>
)
/** "Install app": a phone with an arrow coming down into it. */
const InstallIcon = () => (
  <svg {...iconProps}>
    <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
    <path d="M12 7v7M9 11l3 3 3-3M10 18.5h4" />
  </svg>
)
const CheckIcon = () => (
  <svg {...iconProps}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
)
const LinkIcon = () => (
  <svg {...iconProps}>
    <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
    <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
  </svg>
)
const CloseGlyph = () => (
  <svg {...iconProps} strokeWidth={2}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
)

/** A brass key-cap showing the button to look for. */
const Key = ({ children, label }: { children: ReactNode; label: string }) => (
  <span className="mx-0.5 inline-flex items-center gap-1 rounded-md border border-[#C8A252]/60 bg-[#C8A252]/12 px-1.5 py-0.5 align-middle text-[#E9D29A]" aria-label={label}>
    {children}
  </span>
)

function Steps({ steps }: { steps: ReactNode[] }) {
  return (
    <ol className="flex flex-col gap-3">
      {steps.map((s, i) => (
        <li key={i} className="flex gap-3">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[#C8A252] font-mono text-[0.8rem] text-[#C8A252]">{i + 1}</span>
          <p className="pt-0.5 font-serif text-[1rem] leading-snug text-[#E6DCC6]">{s}</p>
        </li>
      ))}
    </ol>
  )
}

const primaryBtn =
  'inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#C8A252] px-5 font-mono text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-[#0B131E] transition-colors hover:bg-[#D8B566] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A252]'
const ghostBtn =
  'inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#C8A252]/60 px-4 font-mono text-[0.66rem] uppercase tracking-[0.14em] text-[#C8A252] hover:bg-[#C8A252]/12 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C8A252]'

function IosSafari() {
  return (
    <Steps
      steps={[
        <>
          Tap the <Key label="Share">
            <ShareIcon /> Share
          </Key>{' '}
          button in Safari’s bottom or top toolbar. If you don’t see it, tap <Key label="More">
            <MoreIcon />
          </Key>{' '}
          first, then Share.
        </>,
        <>
          Scroll down the share sheet and tap <Key label="Add to Home Screen">
            <AddSquareIcon /> Add to Home Screen
          </Key>
          .
        </>,
        <>
          Tap <strong className="text-[#F4EFE6]">Add</strong> in the top-right corner. Keeper’s Lantern will appear on your Home Screen with its brass lighthouse icon and open full-screen like a native app.
        </>,
      ]}
    />
  )
}

function IosOther() {
  const [copied, setCopied] = useState(false)
  const url = typeof location === 'undefined' ? '' : `${location.origin}/`
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      // Older webviews: fall back to a hidden field and the copy command.
      const field = document.createElement('textarea')
      field.value = url
      field.setAttribute('readonly', '')
      field.style.cssText = 'position:fixed;opacity:0'
      document.body.appendChild(field)
      field.select()
      document.execCommand('copy')
      field.remove()
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2200)
  }
  return (
    <div className="flex flex-col gap-3">
      <p className="font-serif text-[1rem] leading-snug text-[#E6DCC6]">
        On iPhone and iPad, <strong className="text-[#F4EFE6]">Safari</strong> is the sure way to add a web app to the Home Screen: in-app browsers (Mail, Messages,
        social apps) can’t do it, and other browsers offer it only on newer iOS, if at all. Copy the link, open Safari, paste it into the address bar, then follow the
        Safari steps.
      </p>
      <button type="button" onClick={() => void copy()} className={primaryBtn} aria-live="polite">
        {copied ? (
          <>
            <CheckIcon /> Copied!
          </>
        ) : (
          <>
            <LinkIcon /> Copy Link for Safari
          </>
        )}
      </button>
      <p className="font-mono text-[0.66rem] text-[#C8A252]/80">{url}</p>
    </div>
  )
}

function Android() {
  const deferred = useStore(installPrompt)
  const installed = useStore(installedNow)
  const [outcome, setOutcome] = useState<'accepted' | 'dismissed' | null>(null)
  if (installed || outcome === 'accepted') {
    return <p className="font-serif text-[1rem] text-[#E6DCC6]">Installed. Keeper’s Lantern is on your home screen; open it from there for the full-screen atlas.</p>
  }
  return (
    <div className="flex flex-col gap-4">
      {deferred && (
        <button
          type="button"
          onClick={() => void promptInstall().then((ok) => setOutcome(ok ? 'accepted' : 'dismissed'))}
          className={primaryBtn}
        >
          <InstallIcon /> Add to Home Screen
        </button>
      )}
      {(!deferred || outcome === 'dismissed') && (
        <>
          {deferred === null && (
            <p className="font-serif text-[0.92rem] italic text-[#C8A252]/90">Your browser hasn’t offered one-tap install yet. Use its menu instead:</p>
          )}
          <Steps
            steps={[
              <>
                Tap the <Key label="Menu">
                  <KebabIcon />
                </Key>{' '}
                menu in the top-right corner (in Samsung Internet, the ≡ menu at the bottom).
              </>,
              <>
                Tap <Key label="Add to Home screen or Install app">
                  <InstallIcon /> Add to Home screen
                </Key>{' '}
                or <strong className="text-[#F4EFE6]">Install app</strong>.
              </>,
              <>
                Tap <strong className="text-[#F4EFE6]">Install</strong> (or <strong className="text-[#F4EFE6]">Add</strong>) to confirm. The brass lighthouse icon appears on your home screen.
              </>,
            ]}
          />
        </>
      )}
    </div>
  )
}

const TABS: { id: Exclude<InstallPlatform, 'other'>; label: string }[] = [
  { id: 'ios-safari', label: 'iPhone · Safari' },
  { id: 'ios-other', label: 'iPhone · Other' },
  { id: 'android', label: 'Android' },
]

/** The step-by-step guide, for the visitor's own browser first. */
export function InstallGuideModal() {
  const open = useStore(installGuideOpen)
  const [tab, setTab] = useState<Exclude<InstallPlatform, 'other'>>(() => {
    const p = detectPlatform()
    return p === 'other' ? 'ios-safari' : p
  })
  const close = useCallback(() => installGuideOpen.set(false), [])
  const closeRef = useRef<HTMLButtonElement>(null)
  const boxRef = useRef<HTMLElement>(null)
  useModal(boxRef, open, { initialFocus: false })

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus({ preventScroll: true })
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
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#03060B]/70 backdrop-blur-[3px] sm:items-center sm:px-4" onClick={close}>
      <section
        ref={boxRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="kl-install-title"
        onClick={(e) => e.stopPropagation()}
        className="relative flex w-full max-w-[480px] flex-col overflow-hidden rounded-t-2xl border border-[#C8A252]/70 text-[#EFE6D2] shadow-[0_-12px_40px_rgba(0,0,0,0.5)] sm:rounded-2xl"
        style={{ background: NAVY, maxHeight: 'calc(92dvh - env(safe-area-inset-top, 0px))' }}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-full text-[#C8A252] hover:bg-[#C8A252]/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C8A252]"
        >
          <CloseGlyph />
        </button>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-5" style={{ paddingBottom: 'calc(20px + env(safe-area-inset-bottom, 0px))' }}>
          <span className="font-mono text-[0.62rem] uppercase tracking-[0.18em]" style={{ color: BRASS }}>
            Install the Atlas
          </span>
          <h2 id="kl-install-title" className="mt-1.5 pr-10 font-display text-[1.45rem] font-semibold leading-tight text-[#F4EFE6]">
            Save Keeper’s Lantern to Your Home Screen
          </h2>
          <p className="mt-1 font-serif text-[0.92rem] text-[#C9BFA8]">It opens full-screen, without the browser bars, and its core still loads when the signal drops.</p>
          <div role="tablist" aria-label="Device and browser" className="mt-4 grid grid-cols-3 gap-1 rounded-full border border-[#C8A252]/40 p-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`min-h-[44px] rounded-full px-1 font-mono text-[0.58rem] uppercase tracking-[0.08em] transition-colors ${
                  tab === t.id ? 'bg-[#C8A252] text-[#0B131E]' : 'text-[#C8A252] hover:bg-[#C8A252]/12'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div role="tabpanel" className="mt-4">
            {tab === 'ios-safari' ? <IosSafari /> : tab === 'ios-other' ? <IosOther /> : <Android />}
          </div>
        </div>
      </section>
    </div>,
    document.body,
  )
}

/**
 * A compact banner over the foot of the globe, on phones and tablets in a browser
 * tab, once Welcome Aboard and What's New are out of the way.
 */
export function InstallBanner({ hidden }: { hidden?: boolean }) {
  const welcome = useStore(welcomed)
  const seen = useStore(seenRelease)
  const guide = useStore(installGuideOpen)
  const installed = useStore(installedNow)
  const [eligible] = useState(() => isMobileDevice() && !isStandalone() && !installBannerDismissed())
  const [gone, setGone] = useState(false)

  if (!eligible || gone || hidden || guide || installed || !welcome || seen !== CURRENT_RELEASE.version) return null
  return (
    <aside
      aria-label="Save Keeper’s Lantern to your Home Screen"
      className="fixed inset-x-3 z-20 mx-auto flex max-w-[520px] items-center gap-3 rounded-2xl border border-[#C8A252]/70 px-3.5 py-3 shadow-[0_10px_30px_rgba(0,0,0,0.45)]"
      style={{ background: NAVY, bottom: 'calc(var(--kl-bottom-h, calc(var(--kl-ded-h, 0px) + var(--kl-attrib-h, 0px))) + 72px)' }}
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#C8A252]/60 text-[#C8A252]">
        <InstallIcon />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <p className="font-serif text-[0.98rem] font-semibold leading-tight text-[#F4EFE6]">Save Keeper’s Lantern to Your Home Screen</p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setGone(true)
              installGuideOpen.set(true)
            }}
            className="inline-flex min-h-[44px] items-center rounded-full bg-[#C8A252] px-4 font-mono text-[0.64rem] font-semibold uppercase tracking-[0.12em] text-[#0B131E] hover:bg-[#D8B566] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A252]"
          >
            How to Save
          </button>
          <button
            type="button"
            onClick={() => {
              dismissInstallBanner()
              setGone(true)
            }}
            className={`${ghostBtn} min-h-[44px]`}
          >
            Not Now
          </button>
        </div>
      </div>
    </aside>
  )
}

/** The permanent way back to the guide, at the foot of Explore & Layers (phones and tablets in a browser tab). */
export function InstallAppButton() {
  const [show] = useState(() => isMobileDevice() && !isStandalone())
  const installed = useStore(installedNow)
  if (!show || installed) return null
  return (
    <div className="mt-6 border-t border-hairline pt-4">
      <button
        type="button"
        onClick={() => installGuideOpen.set(true)}
        className="kl-touch kl-focus flex w-full items-center justify-center gap-2 rounded-full border border-accent px-4 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-accent hover:bg-accent-soft"
      >
        <InstallIcon /> Save App to Home Screen
      </button>
    </div>
  )
}
