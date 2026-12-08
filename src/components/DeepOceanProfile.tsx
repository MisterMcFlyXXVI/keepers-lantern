import { DEEP_OCEAN_LANDMARKS, type MaritimePoi } from '../data/places/maritimeLandmarks'

/**
 * Ocean Depth & Sunlight-Zone Profile: a compact engraved section of the water
 * column, from the surface to the bottom of the Challenger Deep, with the five
 * pelagic zones banded by depth, the Titanic's wreck depth (3,800 m) as a dashed
 * reference, the other deep-ocean landmarks as faint ticks, and this landmark's
 * own sounding as a lead line to its floor.
 *
 * The depth axis is a square-root scale, so a 124 m blue hole and an 11 km trench
 * both read clearly; the caption says so.
 */

const MAX = 11000
const TITANIC_M = 3800

const ZONES = [
  { name: 'Epipelagic', alias: 'Sunlight zone', from: 0, to: 200, fill: '#2B7FA8' },
  { name: 'Mesopelagic', alias: 'Twilight zone', from: 200, to: 1000, fill: '#1D5A80' },
  { name: 'Bathypelagic', alias: 'Midnight zone', from: 1000, to: 4000, fill: '#143E5E' },
  { name: 'Abyssopelagic', alias: 'Abyss', from: 4000, to: 6000, fill: '#0D2A42' },
  { name: 'Hadal', alias: 'Trenches', from: 6000, to: MAX, fill: '#081B2C' },
] as const

const W = 340
const H = 264
const TOP = 16
const BOTTOM = H - 12
const y = (d: number) => TOP + Math.sqrt(Math.min(d, MAX) / MAX) * (BOTTOM - TOP)
const fmt = (m: number) => `${m.toLocaleString('en-GB')} m`

function zoneOf(depthM: number) {
  return ZONES.find((z) => depthM <= z.to) ?? ZONES[ZONES.length - 1]
}

export function DeepOceanProfile({ m }: { m: MaritimePoi }) {
  const depth = m.depthM
  if (!depth) return null
  const zone = zoneOf(depth)
  const ratio = depth / TITANIC_M
  const compare =
    ratio >= 1.05
      ? `${ratio.toFixed(1)} times as deep as the Titanic’s wreck`
      : ratio <= 0.95
        ? `${fmt(TITANIC_M - depth)} shallower than the Titanic’s wreck`
        : 'about as deep as the Titanic’s wreck'
  const lineX = W - 92
  const floor = y(depth)
  return (
    <section className="flex flex-col gap-2" data-depth-profile={m.id}>
      <span className="kl-eyebrow">Ocean Depth &amp; Sunlight-Zone Profile</span>
      <figure className="overflow-hidden rounded-lg border border-hairline">
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`${m.name}: ${fmt(depth)} deep, in the ${zone.name} (${zone.alias}); ${compare}.`}>
          <defs>
            <linearGradient id="kl-depth-sky" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#F5E6B8" stopOpacity=".55" />
              <stop offset="1" stopColor="#F5E6B8" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width={W} height={TOP} fill="#0B131E" />
          {ZONES.map((z) => (
            <g key={z.name}>
              <rect x="0" y={y(z.from)} width={W} height={y(z.to) - y(z.from)} fill={z.fill} />
              <line x1="0" x2={W} y1={y(z.from)} y2={y(z.from)} stroke="#9FC6DA" strokeOpacity=".25" strokeWidth=".6" />
              <text x="8" y={y(z.from) + 12} fontSize="9.5" fontFamily="var(--font-mono)" fill="#E6EEF3" fillOpacity={z.name === zone.name ? 1 : 0.72}>
                {z.name.toUpperCase()}
              </text>
              <text x="8" y={y(z.from) + 23} fontSize="9" fontStyle="italic" fontFamily="var(--font-serif)" fill="#CFE0EA" fillOpacity=".7">
                {z.alias} · {z.from.toLocaleString('en-GB')}–{z.to.toLocaleString('en-GB')} m
              </text>
            </g>
          ))}
          {/* Sunlight fading with depth. */}
          <rect x="0" y={TOP} width={W} height={y(1000) - TOP} fill="url(#kl-depth-sky)" />
          {/* The surface. */}
          <path d={`M0 ${TOP} q 8 -3 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0`} fill="none" stroke="#9FD8E6" strokeWidth="1.2" />
          <text x={W - 6} y={TOP - 4} fontSize="8.5" textAnchor="end" fontFamily="var(--font-mono)" fill="#9FD8E6">
            SEA LEVEL
          </text>

          {/* The Titanic's wreck depth, for scale. */}
          <line x1="0" x2={W} y1={y(TITANIC_M)} y2={y(TITANIC_M)} stroke="#E9C46A" strokeWidth="1" strokeDasharray="4 3" />
          <text x={W - 6} y={y(TITANIC_M) - 3} fontSize="8.5" textAnchor="end" fontFamily="var(--font-mono)" fill="#E9C46A">
            TITANIC WRECK · 3,800 m
          </text>

          {/* The other deep-ocean landmarks, as faint ticks. */}
          {DEEP_OCEAN_LANDMARKS.filter((o) => o.id !== m.id && o.depthM).map((o) => (
            <g key={o.id}>
              <title>{`${o.name}: ${fmt(o.depthM!)}`}</title>
              <line x1={W - 20} x2={W - 8} y1={y(o.depthM!)} y2={y(o.depthM!)} stroke="#CFE0EA" strokeOpacity=".55" strokeWidth="1.4" />
            </g>
          ))}

          {/* This landmark's sounding: a lead line from the surface to its floor. */}
          <line x1={lineX} x2={lineX} y1={TOP} y2={floor} stroke="#F2F6F8" strokeWidth="1.1" strokeDasharray="1 2.2" />
          <path d={`M${lineX - 4} ${floor - 9} h8 l-1 9 h-6 z`} fill="#5B8DEF" stroke="#F2F6F8" strokeWidth=".8" />
          <path d={`M${lineX - 26} ${floor + 0.5} h52`} stroke="#5B8DEF" strokeWidth="2.2" strokeLinecap="round" />
          <text x={lineX + 8} y={floor < BOTTOM - 14 ? floor + 13 : floor - 12} fontSize="10.5" fontWeight="600" fontFamily="var(--font-mono)" fill="#FFFFFF">
            {fmt(depth)}
          </text>
        </svg>
        <figcaption className="border-t border-hairline px-3 py-2 font-serif text-[0.9rem] leading-snug text-ink">
          The floor lies in the <strong>{zone.name}</strong> ({zone.alias.toLowerCase()}), {compare}.
          <span className="mt-1 block font-mono text-[0.6rem] leading-relaxed text-faint">
            Square-root depth scale, so shallow and hadal depths both show. Ticks on the right mark the other deep-ocean landmarks.
          </span>
        </figcaption>
      </figure>
    </section>
  )
}
