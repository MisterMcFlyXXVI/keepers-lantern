const base = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

export const MoonIcon = () => (
  <svg {...base}>
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
  </svg>
)

export const SunIcon = () => (
  <svg {...base}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
  </svg>
)

export const LayersIcon = () => (
  <svg {...base}>
    <path d="M12 3 2.5 8 12 13l9.5-5z" />
    <path d="m2.5 12.5 9.5 5 9.5-5" />
    <path d="m2.5 16.5 9.5 5 9.5-5" opacity="0.55" />
  </svg>
)

export const CloseIcon = () => (
  <svg {...base}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
)

export const ChevronIcon = () => (
  <svg {...base} width={18} height={18}>
    <path d="m6 9 6 6 6-6" />
  </svg>
)

/** Compass rose crossed by a cutlass. */
export const PirateIcon = () => (
  <svg {...base} width={22} height={22}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 3.5 13.2 10.8 12 12l-1.2-1.2z M12 20.5l-1.2-7.3L12 12l1.2 1.2z" fill="currentColor" stroke="none" opacity=".85" />
    <path d="M5.5 18.5C9 16.2 13 12 17.8 5.6" strokeWidth={1.7} />
    <path d="m4.6 17.6 2 2M5.3 20l-1.2 1.2" strokeWidth={1.8} />
  </svg>
)
