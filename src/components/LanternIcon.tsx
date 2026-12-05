interface Props {
  size?: number
  className?: string
}

/** Antique brass lighthouse lantern with a softly glowing flame. */
export function LanternIcon({ size = 28, className }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
      style={{ color: 'var(--kl-brass)' }}
    >
      <defs>
        <radialGradient id="kl-flame-glow" cx="50%" cy="60%" r="50%">
          <stop offset="0%" stopColor="var(--kl-flame)" stopOpacity="0.55" />
          <stop offset="100%" stopColor="var(--kl-flame)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="16" cy="17" r="8" fill="url(#kl-flame-glow)" />
      <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="16" cy="3.6" r="1.6" />
        <path d="M10.5 9.5 16 5.6l5.5 3.9z" />
        <path d="M9 9.5h14" />
        <rect x="10.5" y="10.5" width="11" height="12" rx="1" />
        <path d="M14.2 10.5v12M17.8 10.5v12" opacity="0.7" />
        <path d="M9 23.5h14l-1.5 3.5h-11z" />
        <path d="M12.5 29h7" />
      </g>
      <path
        d="M16 20.2c-1.6 0-2.4-1.1-2.4-2.4 0-1.6 1.5-2.4 2.4-4.4.9 2 2.4 2.8 2.4 4.4 0 1.3-.8 2.4-2.4 2.4z"
        fill="var(--kl-flame)"
      />
    </svg>
  )
}
