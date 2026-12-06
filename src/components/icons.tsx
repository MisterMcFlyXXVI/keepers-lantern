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

export const BookIcon = () => (
  <svg {...base}>
    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" />
    <path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" />
    <path d="M8.5 7.5h7M8.5 11h5" opacity="0.7" />
  </svg>
)

export const StarIcon = ({ filled }: { filled?: boolean }) => (
  <svg {...base} fill={filled ? 'currentColor' : 'none'}>
    <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
  </svg>
)

export const TextSizeIcon = () => (
  <svg {...base}>
    <path d="M3.5 19 8 7l4.5 12M5.2 14.8h5.6" />
    <path d="M14.5 19l3-8 3 8M15.5 16.4h4" opacity="0.8" />
  </svg>
)

export const CompassIcon = () => (
  <svg {...base}>
    <circle cx="12" cy="12" r="9" />
    <path d="m15.5 8.5-2 5-5 2 2-5z" />
    <path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21" opacity="0.55" />
  </svg>
)

export const WavesIcon = () => (
  <svg {...base}>
    <path d="M2.5 9c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 3-1.5" />
    <path d="M2.5 14c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 3-1.5" opacity="0.7" />
    <path d="M2.5 19c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 3-1.5" opacity="0.45" />
  </svg>
)

/** A brass-bound treasure chest. */
export const ChestIcon = () => (
  <svg {...base}>
    <path d="M3.5 10.5V8a4 4 0 0 1 4-4h9a4 4 0 0 1 4 4v2.5" />
    <rect x="3.5" y="10.5" width="17" height="9" rx="1.2" />
    <path d="M3.5 13.5h17" opacity="0.6" />
    <path d="M8 4.4v15M16 4.4v15" opacity="0.45" />
    <rect x="10.4" y="12" width="3.2" height="3.6" rx="0.6" />
  </svg>
)

export const SearchIcon = () => (
  <svg {...base}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="m15.5 15.5 5 5" />
  </svg>
)

export const MenuIcon = () => (
  <svg {...base}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
)

/** A brass compass die: a die's face with a compass needle across it, for "Surprise Me". */
export const CompassDieIcon = () => (
  <svg {...base}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
    <path d="m12 6.5 2 5.5-2 5.5-2-5.5z" />
    <circle cx="7.3" cy="7.3" r="0.9" fill="currentColor" stroke="none" />
    <circle cx="16.7" cy="16.7" r="0.9" fill="currentColor" stroke="none" />
  </svg>
)

/** Antique brass dividers: a hinged head and two legs with needle points. */
export const DividersIcon = () => (
  <svg {...base}>
    <circle cx="12" cy="4.5" r="1.8" />
    <path d="M11 6.2 5.5 20.5M13 6.2l5.5 14.3" />
    <path d="M7.8 14.5h8.4" opacity="0.6" />
  </svg>
)

/** Eye at a lantern-room window: the View from the Lantern Room. */
export const LanternViewIcon = () => (
  <svg {...base}>
    <path d="M8 21h8M9.5 21l.8-10h3.4l.8 10M9 11h6l-1-3h-4z" />
    <path d="M3 8.5 7 9.5M21 8.5 17 9.5M3 13.5l4-1M21 13.5l-4-1" opacity="0.6" />
  </svg>
)

export const BellIcon = () => (
  <svg {...base}>
    <path d="M12 3v1.5M7 16.5c1-1.2 1-3 1-6a4 4 0 0 1 8 0c0 3 0 4.8 1 6zM5.5 16.5h13M10.5 19a1.5 1.5 0 0 0 3 0" />
  </svg>
)

export const PrinterIcon = () => (
  <svg {...base}>
    <path d="M7 9V3.5h10V9M7 17H4.5V9h15v8H17M7 14h10v6.5H7z" />
    <path d="M9.5 17h5" opacity="0.6" />
  </svg>
)
