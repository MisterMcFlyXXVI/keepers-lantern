import type { ReactNode } from 'react'

interface Props {
  label: string
  hint?: string
  checked: boolean
  onChange: (next: boolean) => void
  /** A small pin glyph shown before the label. */
  icon?: ReactNode
}

/** Brass-railed switch with a full-width 48px touch row. */
export function Toggle({ label, hint, checked, onChange, icon }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="kl-touch kl-focus flex min-h-[48px] w-full items-center justify-between gap-4 rounded-lg px-2 text-left transition-colors hover:bg-accent-soft"
    >
      <span className="flex min-w-0 items-center gap-2.5">
        {icon && (
          <span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-hairline text-accent">
            {icon}
          </span>
        )}
        <span className="flex min-w-0 flex-col py-1.5">
          <span className="font-serif text-[0.95rem] leading-tight text-ink">{label}</span>
          {hint && <span className="font-mono text-[0.68rem] tracking-wide text-faint">{hint}</span>}
        </span>
      </span>
      <span
        aria-hidden="true"
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-200 ${
          checked ? 'border-accent bg-accent' : 'border-line bg-transparent'
        }`}
      >
        <span
          className={`absolute h-4 w-4 rounded-full transition-transform duration-200 ${
            checked ? 'translate-x-[22px] bg-on-accent' : 'translate-x-[3px] bg-muted'
          }`}
        />
      </span>
    </button>
  )
}
