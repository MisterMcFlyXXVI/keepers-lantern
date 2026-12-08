import { useEffect, useRef, useState } from 'react'

interface Props {
  /** One line, shown in the strip. */
  text: string
  /** The fuller explanation, read by screen readers and shown on hover. */
  detail: string
  /** The short name shown on the tucked-away pill. */
  tucked: string
  action?: { label: string; onClick: () => void }
  onDismiss: () => void
  role?: 'alert' | 'status'
}

/** How long the strip stays open before it tucks itself away. */
const TUCK_MS = 8000

/**
 * A slim one-line notice under the bar. After a few seconds it tucks itself
 * into a small pill (unless the pointer or focus is on it); tapping the pill
 * opens it again. Dismiss closes it for good.
 */
export function TuckedNotice({ text, detail, tucked: pill, action, onDismiss, role = 'status' }: Props) {
  const [tucked, setTucked] = useState(false)
  const [held, setHeld] = useState(false)
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    if (tucked || held) return
    const t = window.setTimeout(() => setTucked(true), TUCK_MS)
    return () => window.clearTimeout(t)
  }, [tucked, held])

  return (
    <aside
      ref={ref}
      role={role}
      aria-label={detail}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => {
        if (!ref.current?.contains(e.relatedTarget as Node)) setHeld(false)
      }}
      className="kl-notice mt-2 flex"
    >
      {tucked ? (
        <button
          type="button"
          onClick={() => setTucked(false)}
          aria-expanded="false"
          title={detail}
          className="kl-glass kl-touch kl-focus kl-notice-in inline-flex items-center gap-2 rounded-full px-3.5 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-muted hover:text-ink"
        >
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#E0A458]" aria-hidden="true" />
          {pill}
        </button>
      ) : (
        <div className="kl-glass kl-notice-in flex min-w-0 max-w-full items-center gap-2 rounded-full py-0.5 pl-4 pr-1">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#E0A458]" aria-hidden="true" />
          <p className="min-w-0 flex-1 truncate font-serif text-[0.9rem] italic text-muted" title={detail}>
            {text}
          </p>
          {action && (
            <button
              type="button"
              onClick={action.onClick}
              className="kl-touch kl-focus shrink-0 rounded-full px-2.5 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-accent underline decoration-dotted underline-offset-4 hover:text-ink"
            >
              {action.label}
            </button>
          )}
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss"
            className="kl-touch kl-focus inline-flex shrink-0 items-center justify-center rounded-full text-muted hover:text-ink"
          >
            ×
          </button>
        </div>
      )}
    </aside>
  )
}
