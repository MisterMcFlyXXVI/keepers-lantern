/**
 * The Beaufort Wind Scale.
 *
 * Francis Beaufort set down his scale in his journal in 1805 as the sail a
 * well-found man-of-war could carry; the Admiralty adopted it in 1838 in the
 * wording given as `sail` below. The sea-state descriptions (“white horses”)
 * were added in the early twentieth century and are the ones mariners use today
 * (WMO). Thresholds are mean wind in knots.
 */
export interface BeaufortForce {
  force: number
  name: string
  /** Upper bound of the force, knots (exclusive, after rounding). */
  below: number
  sea: string
  sail: string
}

export const BEAUFORT: BeaufortForce[] = [
  { force: 0, name: 'Calm', below: 1, sea: 'Sea like a mirror.', sail: 'Calm.' },
  { force: 1, name: 'Light Air', below: 4, sea: 'Ripples with the appearance of scales are formed, but without foam crests.', sail: 'Or just sufficient to give steerage way.' },
  { force: 2, name: 'Light Breeze', below: 7, sea: 'Small wavelets, still short but more pronounced; crests have a glassy appearance and do not break.', sail: 'With which a well-conditioned man-of-war, with all sail set and clean full, would go in smooth water from 1 to 2 knots.' },
  { force: 3, name: 'Gentle Breeze', below: 11, sea: 'Large wavelets; crests begin to break; foam of glassy appearance; perhaps scattered white horses.', sail: 'The same ship would go from 3 to 4 knots.' },
  { force: 4, name: 'Moderate Breeze', below: 17, sea: 'Small waves becoming longer; fairly frequent white horses.', sail: 'The same ship would go from 5 to 6 knots.' },
  { force: 5, name: 'Fresh Breeze', below: 22, sea: 'Moderate waves, taking a more pronounced long form; many white horses are formed; chance of some spray.', sail: 'In which the same ship could just carry close-hauled royals.' },
  { force: 6, name: 'Strong Breeze', below: 28, sea: 'Large waves begin to form; the white foam crests are more extensive everywhere; probably some spray.', sail: 'Single-reefed topsails and top-gallant sails.' },
  { force: 7, name: 'Near Gale', below: 34, sea: 'Sea heaps up and white foam from breaking waves begins to be blown in streaks along the direction of the wind.', sail: 'Double-reefed topsails, jib, &c.' },
  { force: 8, name: 'Gale', below: 41, sea: 'Moderately high waves of greater length; edges of crests begin to break into spindrift; foam is blown in well-marked streaks.', sail: 'Treble-reefed topsails, &c.' },
  { force: 9, name: 'Strong Gale', below: 48, sea: 'High waves; dense streaks of foam along the direction of the wind; crests begin to topple, tumble and roll over; spray may affect visibility.', sail: 'Close-reefed topsails and courses.' },
  { force: 10, name: 'Storm', below: 56, sea: 'Very high waves with long overhanging crests; the surface of the sea takes on a white appearance; the tumbling of the sea becomes heavy and shock-like.', sail: 'With which she could scarcely bear close-reefed main-topsail and reefed fore-sail.' },
  { force: 11, name: 'Violent Storm', below: 64, sea: 'Exceptionally high waves; the sea is completely covered with long white patches of foam; visibility affected.', sail: 'With which she would be reduced to storm staysails.' },
  { force: 12, name: 'Hurricane', below: Infinity, sea: 'The air is filled with foam and spray; sea completely white with driving spray; visibility very seriously affected.', sail: 'To which she could show no canvas.' },
]

/** Shown when the wind speed is missing or not a number, rather than reading it as a hurricane. */
export const BEAUFORT_UNKNOWN: BeaufortForce = { force: -1, name: 'Wind not reported', below: 0, sea: 'The wind speed for this spot is not available right now, so no sea state is given.', sail: '—' }

export function beaufort(knots: number): BeaufortForce {
  if (!Number.isFinite(knots)) return BEAUFORT_UNKNOWN
  const k = Math.round(Math.max(0, knots))
  return BEAUFORT.find((b) => k < b.below) ?? BEAUFORT[12]
}
