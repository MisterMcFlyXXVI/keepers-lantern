/**
 * The ten cloud genera of the WMO International Cloud Atlas, and a field guess
 * at which is most likely overhead from Open-Meteo's model values: cloud cover
 * in three decks, surface and sea-level pressure, humidity and present weather.
 *
 * A weather model does not see cloud shapes, only how much of each height band
 * is filled and what is falling, so this is a reasoned estimate (as a deck
 * officer would make from the barometer and the look of the sky), not an
 * observation. The reasons behind the guess are returned with it.
 *
 * Height bands are the Atlas's figures for temperate latitudes; the low base of
 * nimbostratus and cumulonimbus with their great vertical reach is noted on each.
 */

export type GenusId = 'Ci' | 'Cc' | 'Cs' | 'Ac' | 'As' | 'Ns' | 'Cu' | 'St' | 'Sc' | 'Cb'
export type Etage = 'high' | 'middle' | 'low' | 'vertical'

export interface Proverb {
  text: string
  /** Where it comes from, as far as it can be said. */
  source: string
}

export interface CloudGenus {
  id: GenusId
  name: string
  /** What the Latin says. */
  latin: string
  etage: Etage
  /** Base (and top, for the tall clouds) in feet and metres. */
  baseFt: [number, number]
  baseM: [number, number]
  /** How high the tallest reach, when it is far above the base. */
  topFt?: number
  topM?: number
  look: string
  physics: string
  /** What it tells a seaman about the weather to come. */
  omen: string
  proverbs: Proverb[]
}

const TRAD = 'Traditional English sea and weather rhyme, current among 19th-century seamen'

export const CLOUD_GENERA: CloudGenus[] = [
  {
    id: 'Ci',
    name: 'Cirrus',
    latin: 'a curl or lock of hair',
    etage: 'high',
    baseFt: [16_500, 45_000],
    baseM: [5_000, 13_700],
    look: 'Detached white filaments, hooks and feathery “mares’ tails”, silky in sheen.',
    physics:
      'Ice crystals at −40 °C and colder, falling slowly from a parent cell and drawn into streamers by the strong winds aloft. The direction of the tails shows the wind at that height.',
    omen: 'Thickening, hooked cirrus spreading from the west is often the first sign of a warm front and a depression 24–36 hours off.',
    proverbs: [
      { text: 'Mackerel sky and mares’ tails make lofty ships carry low sails.', source: TRAD },
      { text: 'Trace in the sky the painter’s brush, the winds around you soon will rush.', source: 'Traditional weather rhyme' },
    ],
  },
  {
    id: 'Cc',
    name: 'Cirrocumulus',
    latin: 'a heap of curls',
    etage: 'high',
    baseFt: [16_500, 45_000],
    baseM: [5_000, 13_700],
    look: 'A thin white sheet of tiny grains or ripples with no shading: the true “mackerel sky”.',
    physics:
      'Supercooled droplets and ice in a shallow layer stirred by small-scale overturning or wind shear, which breaks it into ripples. Short-lived: the droplets soon freeze and it becomes cirrus or cirrostratus.',
    omen: 'Often seen ahead of an advancing front; with a falling glass, unsettled weather within a day or so.',
    proverbs: [
      { text: 'Mackerel sky, mackerel sky, never long wet and never long dry.', source: TRAD },
      { text: 'Mackerel scales and mares’ tails make lofty ships carry low sails.', source: TRAD },
    ],
  },
  {
    id: 'Cs',
    name: 'Cirrostratus',
    latin: 'a spread-out sheet of curls',
    etage: 'high',
    baseFt: [16_500, 45_000],
    baseM: [5_000, 13_700],
    look: 'A transparent whitish veil, milky or fibrous, through which the Sun or Moon throws a 22° halo.',
    physics:
      'A wide sheet of ice crystals lifted slowly over the cold air ahead of a warm front. Hexagonal ice prisms bend light by 22°, which draws the halo.',
    omen: 'A veil that thickens and lowers, with the halo fading, means rain or snow is likely within 12–24 hours.',
    proverbs: [
      { text: 'When halo rings the Moon or Sun, rain’s approaching on the run.', source: 'Traditional weather rhyme' },
      { text: 'The bigger the ring, the nearer the wet.', source: 'Traditional weather saying' },
    ],
  },
  {
    id: 'Ac',
    name: 'Altocumulus',
    latin: 'a high heap',
    etage: 'middle',
    baseFt: [6_500, 23_000],
    baseM: [2_000, 7_000],
    look: 'White or grey rolls, rounded masses or flattened cells in rows, each with some shading.',
    physics:
      'Water-droplet cloud in a layer of the middle air that is gently overturning, often where a moist layer is lifted or cooled by radiation at its top.',
    omen: 'Patchy altocumulus in fine weather means little; turreted altocumulus (castellanus) on a warm, close morning often heralds thunder by afternoon.',
    proverbs: [
      { text: 'Mackerel sky, not twenty-four hours dry.', source: TRAD },
      { text: 'When clouds appear like rocks and towers, the earth’s refreshed by frequent showers.', source: 'Traditional weather rhyme' },
    ],
  },
  {
    id: 'As',
    name: 'Altostratus',
    latin: 'a high sheet',
    etage: 'middle',
    baseFt: [6_500, 23_000],
    baseM: [2_000, 7_000],
    look: 'A grey or bluish featureless sheet. The Sun shows weakly “as through ground glass”, with no halo.',
    physics:
      'A deep layer of ice and water lifted over a warm front, thickening and lowering from cirrostratus as the front draws near.',
    omen: 'Steady thickening, a watery Sun and a falling glass: continuous rain or snow is close.',
    proverbs: [
      { text: 'If the Sun goes pale to bed, ’twill rain tomorrow, it is said.', source: 'Traditional weather rhyme' },
      { text: 'Long foretold, long last; short notice, soon past.', source: 'Barometer rule printed by Admiral Robert FitzRoy, 1860s' },
    ],
  },
  {
    id: 'Ns',
    name: 'Nimbostratus',
    latin: 'a rain-bearing sheet',
    etage: 'low',
    baseFt: [0, 10_000],
    baseM: [0, 3_000],
    topFt: 20_000,
    topM: 6_000,
    look: 'A dark grey, ragged layer thick enough to blot out the Sun, with rain or snow falling steadily from it.',
    physics:
      'A thick sheet in the warm sector of a depression, fed by broad, slow ascent over a front. Its base is low, but it reaches through the middle deck.',
    omen: 'Hours of steady rain, poor visibility and a falling or low glass; the wind backs and freshens until the front passes.',
    proverbs: [
      { text: 'Rain before seven, fine before eleven.', source: 'Traditional weather rhyme' },
      { text: 'When the glass falls low, prepare for a blow.', source: TRAD },
    ],
  },
  {
    id: 'Cu',
    name: 'Cumulus',
    latin: 'a heap',
    etage: 'low',
    baseFt: [1_200, 6_500],
    baseM: [400, 2_000],
    look: 'Detached heaps with flat bases and sharp, cauliflower tops, brilliant white in sunshine.',
    physics:
      'Thermals rising from sun-warmed land or sea cool until their water vapour condenses at a level base. Over the open sea they line up along the trade-wind flow.',
    omen: 'Small fair-weather cumulus that flatten in the evening mean settled weather; heaps that tower by midday may grow into showers.',
    proverbs: [
      { text: 'If woolly fleeces deck the heavenly way, be sure no rain disturbs the summer day.', source: 'Traditional weather rhyme' },
      { text: 'When the glass rises high, let all your kites fly.', source: TRAD },
    ],
  },
  {
    id: 'St',
    name: 'Stratus',
    latin: 'a layer',
    etage: 'low',
    baseFt: [0, 1_500],
    baseM: [0, 450],
    look: 'A uniform grey layer with a low base, often hiding hilltops and headlands: fog that has lifted.',
    physics:
      'Moist air cooled from below, by a cold sea or a clear night, until it is saturated near the surface. Sea fog and stratus are the same cloud at different heights.',
    omen: 'Drizzle, and visibility that comes and goes. Foghorns, sounding and a sharp lookout; it often burns off when sun or wind mix it.',
    proverbs: [
      { text: 'Fog on the hill brings water to the mill; fog on the moor brings sun to the door.', source: 'Traditional weather rhyme' },
      { text: 'When the mist comes from the sea, then fine weather it will be.', source: 'Traditional weather rhyme' },
    ],
  },
  {
    id: 'Sc',
    name: 'Stratocumulus',
    latin: 'a layered heap',
    etage: 'low',
    baseFt: [1_200, 6_500],
    baseM: [400, 2_000],
    look: 'Grey and white patches, rolls or lumps joined in a layer, with darker undersides and gaps of blue.',
    physics:
      'The commonest cloud over the oceans: a moist marine layer topped by a temperature inversion, stirred into cells by wind and by cooling at its top.',
    omen: 'Usually settled, grey weather with little rain under high pressure; light drizzle where the layer is thick.',
    proverbs: [
      { text: 'When clouds are upon the hills, they’ll come down by the mills.', source: 'Traditional weather rhyme' },
      { text: 'First rise after low foretells a stronger blow.', source: 'Barometer rule printed by Admiral Robert FitzRoy, 1860s' },
    ],
  },
  {
    id: 'Cb',
    name: 'Cumulonimbus',
    latin: 'a rain-bearing heap',
    etage: 'vertical',
    baseFt: [1_000, 6_500],
    baseM: [300, 2_000],
    topFt: 45_000,
    topM: 13_700,
    look: 'A towering mountain of cloud, dark beneath, often flattened at the top into a fibrous anvil.',
    physics:
      'Deep, unstable ascent carries air from near the sea to the tropopause in a few minutes. Ice and water separate electric charge, so it brings lightning, squalls, hail and downbursts.',
    omen: 'Sudden squalls from any quarter, heavy rain, lightning and waterspouts. Shorten sail early; the wind can veer sharply as it passes.',
    proverbs: [
      { text: 'When the clouds appear like rocks and towers, the earth’s refreshed by frequent showers.', source: 'Traditional weather rhyme' },
      { text: 'When the rain’s before the wind, topsail sheets and halyards mind; when the wind’s before the rain, soon you may make sail again.', source: TRAD },
    ],
  },
]

export const findGenus = (id: GenusId) => CLOUD_GENERA.find((g) => g.id === id)!

export interface CloudInputs {
  /** Cover in each deck, %. */
  low: number
  mid: number
  high: number
  /** Total cover, %. */
  total?: number
  /** Surface pressure, hPa. */
  pressureHpa?: number
  /** Mean-sea-level pressure, hPa. */
  pressureMslHpa?: number
  /** Relative humidity, %. */
  humidity?: number
  /** WMO present-weather code. */
  weatherCode?: number
  /** Precipitation in the last hour, mm. */
  precipMm?: number
  /** Wind speed at 10 m, knots. */
  windKn?: number
  /** Horizontal visibility, metres. */
  visibilityM?: number | null
  /** Change in sea-level pressure over three hours, hPa (the barometric tendency). */
  tendency3h?: number
}

export interface CloudVerdict {
  /** The likeliest genus, or null for a clear sky. */
  genus: CloudGenus | null
  /** A second possibility, when it scores close. */
  runnerUp: CloudGenus | null
  confidence: 'likely' | 'possible' | 'clear'
  /** Why: short clauses read from the inputs. */
  reasons: string[]
  /** The barometer, read the old way. */
  glass: { hpa: number; word: string } | null
}

const ok = (v: number | undefined): v is number => typeof v === 'number' && Number.isFinite(v)

function glassReading(hpa: number): string {
  if (hpa < 990) return 'very low: stormy'
  if (hpa < 1005) return 'low: rain and wind'
  if (hpa < 1015) return 'middling: changeable'
  if (hpa < 1025) return 'high: fair'
  return 'very high: settled and dry'
}

/** The most likely genus overhead, with its reasons. */
export function classifyClouds(x: CloudInputs): CloudVerdict {
  const low = ok(x.low) ? x.low : 0
  const mid = ok(x.mid) ? x.mid : 0
  const high = ok(x.high) ? x.high : 0
  const rh = ok(x.humidity) ? x.humidity : null
  const code = ok(x.weatherCode) ? x.weatherCode : null
  const precip = ok(x.precipMm) ? x.precipMm : 0
  const msl = ok(x.pressureMslHpa) ? x.pressureMslHpa : ok(x.pressureHpa) && x.pressureHpa > 960 ? x.pressureHpa : null
  const glass = msl !== null ? { hpa: msl, word: glassReading(msl) } : null
  const lowP = msl !== null && msl < 1005
  const highP = msl !== null && msl > 1020

  const reasons: string[] = []
  const score: Record<GenusId, number> = { Ci: 0, Cc: 0, Cs: 0, Ac: 0, As: 0, Ns: 0, Cu: 0, St: 0, Sc: 0, Cb: 0 }

  const thunder = code !== null && code >= 95
  const showers = code !== null && code >= 80 && code <= 86
  const steady = code !== null && ((code >= 61 && code <= 67) || (code >= 71 && code <= 77))
  const drizzle = code !== null && code >= 51 && code <= 57
  const fog = code !== null && (code === 45 || code === 48)

  if (thunder) {
    score.Cb += 100
    reasons.push('thunderstorm reported in the present weather')
  }
  if (showers) {
    score.Cb += 35 + (lowP ? 10 : 0)
    score.Cu += 30
    reasons.push('showers rather than steady rain: heaped, convective cloud')
  }
  if (steady) {
    score.Ns += 45 + (low + mid) / 4
    score.As += 15
    reasons.push('steady rain or snow from a deep sheet')
  }
  if (drizzle) {
    score.St += 35
    score.Sc += 25
    reasons.push('drizzle: a shallow, low, moist layer')
  }
  if (fog) {
    score.St += 60
    reasons.push('fog at the surface')
  }
  if (!steady && !showers && !thunder && precip > 0.3) {
    score.Ns += 15
    score.Cu += 10
  }

  // The decks.
  if (low >= 15) {
    if (rh !== null && rh >= 92) {
      score.St += low * 0.7
      score.Sc += low * 0.35
    } else if (low >= 60) {
      score.Sc += low * 0.75
      score.St += low * 0.2
    } else {
      score.Cu += low * 0.9 + (highP ? 10 : 0) + (rh !== null && rh < 80 ? 8 : 0)
      score.Sc += low * 0.5
    }
    if (low >= 60 && mid >= 60) score.Ns += 25 + (lowP ? 15 : 0)
    reasons.push(`${Math.round(low)}% of the low deck filled`)
  }
  if (mid >= 15) {
    if (mid >= 75) {
      score.As += mid * 0.75 + (lowP ? 10 : 0)
      score.Ac += mid * 0.3
    } else {
      score.Ac += mid * 0.8
      score.As += mid * 0.3
    }
    reasons.push(`${Math.round(mid)}% of the middle deck filled`)
  }
  if (high >= 10) {
    if (high >= 70) {
      score.Cs += high * 0.8
      score.Ci += high * 0.3
    } else if (high >= 20 && high <= 55 && mid >= 5 && mid <= 40) {
      score.Cc += high * 0.6
      score.Ci += high * 0.55
    } else {
      score.Ci += high * 0.85
      score.Cs += high * 0.2
    }
    reasons.push(`${Math.round(high)}% of the high deck filled`)
  }
  // Lower decks hide the ones above them from a watcher on deck.
  if (low >= 80) {
    score.Ci *= 0.3
    score.Cc *= 0.3
    score.Cs *= 0.3
    score.Ac *= 0.6
    score.As *= 0.7
  }
  if (lowP) {
    score.Ns += 8
    score.As += 5
    score.Cb += showers ? 5 : 0
  }
  if (highP) {
    score.Cu += 4
    score.Sc += 4
  }

  // Wind, visibility and the glass's tendency: what the deck watch reads besides the sky.
  const wind = ok(x.windKn) ? x.windKn : null
  const vis = typeof x.visibilityM === 'number' && Number.isFinite(x.visibilityM) ? x.visibilityM : null
  const tend = ok(x.tendency3h) ? x.tendency3h : null
  if (vis !== null && vis < 1000 && low >= 40) {
    score.St += 30
    reasons.push(`visibility under 1 km: cloud down on the water`)
  } else if (vis !== null && vis < 5000 && (drizzle || (rh !== null && rh >= 92)) && low >= 30) {
    score.St += 12
    reasons.push(`visibility ${(vis / 1000).toFixed(1)} km in moist air`)
  }
  if (wind !== null && low >= 30) {
    if (wind >= 17 && !(rh !== null && rh >= 95)) {
      score.Sc += 10
      score.St *= 0.8
      reasons.push(`a ${Math.round(wind)}-knot wind stirring the low layer into rolls`)
    } else if (wind < 5 && rh !== null && rh >= 90) {
      score.St += 10
      reasons.push(`light airs (${Math.round(wind)} kn) under a flat, still layer`)
    }
  }
  if (tend !== null) {
    if (tend <= -3) {
      score.As += 8
      score.Ns += 8
      score.Cs += 5
      reasons.push(`the glass falling ${Math.abs(tend).toFixed(1)} hPa in three hours`)
    } else if (tend >= 2) {
      score.Cu += 5
      score.Sc += 3
      reasons.push(`the glass rising ${tend.toFixed(1)} hPa in three hours`)
    }
  }
  if (glass) reasons.push(`the glass at ${glass.hpa.toFixed(0)} hPa, ${glass.word}`)
  if (rh !== null) reasons.push(`humidity ${Math.round(rh)}%`)

  const ranked = (Object.entries(score) as [GenusId, number][]).sort((a, b) => b[1] - a[1])
  const [topId, top] = ranked[0]
  const [secondId, second] = ranked[1]
  if (top < 12) {
    return { genus: null, runnerUp: high > 2 ? findGenus('Ci') : null, confidence: 'clear', reasons: reasons.length ? reasons : ['almost no cloud in any deck'], glass }
  }
  return {
    genus: findGenus(topId),
    runnerUp: second >= top * 0.6 && second >= 12 ? findGenus(secondId) : null,
    confidence: top >= 45 && second < top * 0.75 ? 'likely' : 'possible',
    reasons,
    glass,
  }
}

/** "16,500–45,000 ft · 5,000–13,700 m", with the tops for the tall clouds. */
export function altitudeBand(g: CloudGenus): { ft: string; m: string } {
  const n = (v: number) => v.toLocaleString('en-GB')
  const ft = `${g.baseFt[0] === 0 ? 'surface' : n(g.baseFt[0])}–${n(g.baseFt[1])} ft${g.topFt ? `, tops to ${n(g.topFt)} ft` : ''}`
  const m = `${g.baseM[0] === 0 ? 'surface' : n(g.baseM[0])}–${n(g.baseM[1])} m${g.topM ? `, tops to ${n(g.topM)} m` : ''}`
  return { ft, m }
}

export const ETAGE_LABEL: Record<Etage, string> = {
  high: 'High cloud',
  middle: 'Middle cloud',
  low: 'Low cloud',
  vertical: 'Cloud of vertical development',
}
