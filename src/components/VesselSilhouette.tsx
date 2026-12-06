import type { VesselRigType } from '../data/types'

/**
 * Engraved side views, one per rig, drawn on a 64 × 32 grid with the waterline
 * at y = 24. Hulls are filled; masts, yards and rigging are stroked.
 */
const SHAPES: Record<VesselRigType, { hull: string; rig: string; sails?: string }> = {
  Galleon: {
    hull: 'M6 18 L12 18 L14 20 L46 20 L50 15 L58 14 L56 22 L50 25 L14 25 L8 22 Z',
    rig: 'M20 20 V5 M33 20 V2 M46 16 V6 M58 14 L63 9',
    sails: 'M16 7 H24 L23 12 H17 Z M16 13 H24 L23 18 H17 Z M28 4 H38 L37 10 H29 Z M28 11 H38 L37 17 H29 Z M46 7 L52 15 H46 Z',
  },
  Brigantine: {
    hull: 'M6 19 L56 19 L60 16 L56 24 L12 24 Z',
    rig: 'M24 19 V4 M40 19 V3 M56 17 L63 12',
    sails: 'M19 6 H29 L28 11 H20 Z M19 12 H29 L28 17 H20 Z M40 4 L50 17 H40 Z M44 18 L56 9 L58 17 Z',
  },
  Sloop: {
    hull: 'M8 19 L56 19 L61 16 L56 24 L13 24 Z',
    rig: 'M30 19 V2 M56 17 L63 13',
    sails: 'M30 3 L30 18 L14 18 Z M31 3 L58 17 L31 17 Z',
  },
  Clipper: {
    hull: 'M3 20 L58 20 L63 15 L58 24 L8 24 Z',
    rig: 'M16 20 V3 M31 20 V1 M46 20 V3 M58 19 L64 12',
    sails: 'M12 4 H20 V8 H12 Z M11 9 H21 V13 H11 Z M10 14 H22 V18 H10 Z M27 2 H35 V6 H27 Z M26 7 H36 V11 H26 Z M25 12 H37 V17 H25 Z M42 4 H50 V8 H42 Z M41 9 H51 V13 H41 Z M40 14 H52 V18 H40 Z',
  },
  Steamship: {
    hull: 'M3 18 L61 18 L58 25 L7 25 Z',
    rig: 'M14 18 V4 M50 18 V5',
    sails: 'M18 13 H46 V18 H18 Z M22 10 H40 V13 H22 Z M27 4 H33 V10 H27 Z M35 6 H40 V10 H35 Z',
  },
  Warship: {
    hull: 'M2 19 L62 19 L59 25 L6 25 Z',
    rig: 'M33 19 V3 M10 15 H4 M54 15 H60',
    sails: 'M24 11 H42 V19 H24 Z M28 7 H38 V11 H28 Z M44 13 H48 V19 H44 Z M8 15 H16 V19 H8 Z M48 15 H56 V19 H48 Z',
  },
  Ironclad: {
    hull: 'M4 21 L60 21 L58 25 L6 25 Z',
    rig: 'M23 17 H17',
    sails: 'M23 15 Q31 12 39 15 V21 H23 Z M46 18 H50 V21 H46 Z',
  },
  Submarine: {
    hull: 'M6 20 Q10 14 32 14 Q56 14 60 20 Q56 24 32 24 Q10 24 6 20 Z',
    rig: 'M3 20 H6 M60 20 L63 17',
    sails: 'M24 9 H31 V14 H24 Z',
  },
  Ancient: {
    hull: 'M4 14 Q8 22 18 22 L48 22 Q56 22 60 12 L58 17 Q50 25 32 25 Q12 25 4 14 Z',
    rig: 'M32 22 V4 M20 6 H44',
    sails: 'M21 6 H43 Q42 13 43 19 H21 Q22 13 21 6 Z',
  },
}

/** A brass badge with the vessel's silhouette and rig, for the head of a wreck reading. */
export function VesselSilhouette({ rig }: { rig: VesselRigType }) {
  const s = SHAPES[rig]
  return (
    <div className="inline-flex items-center gap-2 self-start rounded-full border border-accent/60 bg-accent-soft py-1 pl-2 pr-3 text-accent" data-rig={rig}>
      <svg viewBox="0 0 64 32" width="56" height="28" role="img" aria-label={`${rig} silhouette`}>
        <path d="M0 24.5 H64" stroke="currentColor" strokeOpacity="0.45" strokeWidth="0.8" strokeDasharray="2 2" fill="none" />
        {s.sails && <path d={s.sails} fill="currentColor" fillOpacity="0.28" stroke="currentColor" strokeWidth="0.6" />}
        <path d={s.rig} stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" fill="none" />
        <path d={s.hull} fill="currentColor" />
      </svg>
      <span className="font-mono text-[0.62rem] uppercase tracking-[0.14em]">{rig}</span>
    </div>
  )
}
