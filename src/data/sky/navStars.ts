/**
 * The 57 selected stars of the Nautical Almanac, numbered as the Almanac numbers
 * them, plus Polaris (which has its own pole-star tables there).
 *
 * Positions are J2000 right ascension (hours, minutes, seconds) and declination
 * (degrees, arc-minutes), rounded for a chart, with visual magnitudes. Precession
 * to the date shown is applied at display time; proper motion (a few arc-minutes
 * over three centuries for most of these stars) is ignored.
 */
export interface NavStar {
  /** Almanac number; 0 for Polaris. */
  n: number
  name: string
  /** Right ascension, decimal hours (J2000). */
  ra: number
  /** Declination, decimal degrees (J2000). */
  dec: number
  mag: number
  constellation: string
  /** Picked out with a label and a halo on the dome. */
  featured?: boolean
}

const ra = (h: number, m: number, s: number) => h + m / 60 + s / 3600
const dec = (d: number, m: number) => Math.sign(d || 1) * (Math.abs(d) + m / 60)
/** For declinations between 0° and −1°. */
const decSouth = (m: number) => -m / 60

export const NAV_STARS: NavStar[] = [
  { n: 0, name: 'Polaris', ra: ra(2, 31, 49), dec: dec(89, 16), mag: 2.0, constellation: 'Ursa Minor', featured: true },
  { n: 1, name: 'Alpheratz', ra: ra(0, 8, 23), dec: dec(29, 5), mag: 2.1, constellation: 'Andromeda' },
  { n: 2, name: 'Ankaa', ra: ra(0, 26, 17), dec: dec(-42, 18), mag: 2.4, constellation: 'Phoenix' },
  { n: 3, name: 'Schedar', ra: ra(0, 40, 30), dec: dec(56, 32), mag: 2.2, constellation: 'Cassiopeia' },
  { n: 4, name: 'Diphda', ra: ra(0, 43, 35), dec: dec(-17, 59), mag: 2.0, constellation: 'Cetus' },
  { n: 5, name: 'Achernar', ra: ra(1, 37, 43), dec: dec(-57, 14), mag: 0.5, constellation: 'Eridanus' },
  { n: 6, name: 'Hamal', ra: ra(2, 7, 10), dec: dec(23, 28), mag: 2.0, constellation: 'Aries' },
  { n: 7, name: 'Acamar', ra: ra(2, 58, 16), dec: dec(-40, 18), mag: 3.2, constellation: 'Eridanus' },
  { n: 8, name: 'Menkar', ra: ra(3, 2, 17), dec: dec(4, 5), mag: 2.5, constellation: 'Cetus' },
  { n: 9, name: 'Mirfak', ra: ra(3, 24, 19), dec: dec(49, 52), mag: 1.8, constellation: 'Perseus' },
  { n: 10, name: 'Aldebaran', ra: ra(4, 35, 55), dec: dec(16, 31), mag: 0.9, constellation: 'Taurus' },
  { n: 11, name: 'Rigel', ra: ra(5, 14, 32), dec: dec(-8, 12), mag: 0.1, constellation: 'Orion', featured: true },
  { n: 12, name: 'Capella', ra: ra(5, 16, 41), dec: dec(46, 0), mag: 0.1, constellation: 'Auriga', featured: true },
  { n: 13, name: 'Bellatrix', ra: ra(5, 25, 8), dec: dec(6, 21), mag: 1.6, constellation: 'Orion' },
  { n: 14, name: 'Elnath', ra: ra(5, 26, 18), dec: dec(28, 36), mag: 1.7, constellation: 'Taurus' },
  { n: 15, name: 'Alnilam', ra: ra(5, 36, 13), dec: decSouth(12), mag: 1.7, constellation: 'Orion' },
  { n: 16, name: 'Betelgeuse', ra: ra(5, 55, 10), dec: dec(7, 24), mag: 0.5, constellation: 'Orion', featured: true },
  { n: 17, name: 'Canopus', ra: ra(6, 23, 57), dec: dec(-52, 42), mag: -0.7, constellation: 'Carina', featured: true },
  { n: 18, name: 'Sirius', ra: ra(6, 45, 9), dec: dec(-16, 43), mag: -1.5, constellation: 'Canis Major', featured: true },
  { n: 19, name: 'Adhara', ra: ra(6, 58, 38), dec: dec(-28, 58), mag: 1.5, constellation: 'Canis Major' },
  { n: 20, name: 'Procyon', ra: ra(7, 39, 18), dec: dec(5, 13), mag: 0.4, constellation: 'Canis Minor' },
  { n: 21, name: 'Pollux', ra: ra(7, 45, 19), dec: dec(28, 2), mag: 1.1, constellation: 'Gemini' },
  { n: 22, name: 'Avior', ra: ra(8, 22, 31), dec: dec(-59, 31), mag: 1.9, constellation: 'Carina' },
  { n: 23, name: 'Suhail', ra: ra(9, 8, 0), dec: dec(-43, 26), mag: 2.2, constellation: 'Vela' },
  { n: 24, name: 'Miaplacidus', ra: ra(9, 13, 12), dec: dec(-69, 43), mag: 1.7, constellation: 'Carina' },
  { n: 25, name: 'Alphard', ra: ra(9, 27, 35), dec: dec(-8, 40), mag: 2.0, constellation: 'Hydra' },
  { n: 26, name: 'Regulus', ra: ra(10, 8, 22), dec: dec(11, 58), mag: 1.4, constellation: 'Leo' },
  { n: 27, name: 'Dubhe', ra: ra(11, 3, 44), dec: dec(61, 45), mag: 1.8, constellation: 'Ursa Major' },
  { n: 28, name: 'Denebola', ra: ra(11, 49, 4), dec: dec(14, 34), mag: 2.1, constellation: 'Leo' },
  { n: 29, name: 'Gienah', ra: ra(12, 15, 48), dec: dec(-17, 33), mag: 2.6, constellation: 'Corvus' },
  { n: 30, name: 'Acrux', ra: ra(12, 26, 36), dec: dec(-63, 6), mag: 0.8, constellation: 'Crux' },
  { n: 31, name: 'Gacrux', ra: ra(12, 31, 10), dec: dec(-57, 7), mag: 1.6, constellation: 'Crux' },
  { n: 32, name: 'Alioth', ra: ra(12, 54, 2), dec: dec(55, 58), mag: 1.8, constellation: 'Ursa Major' },
  { n: 33, name: 'Spica', ra: ra(13, 25, 12), dec: dec(-11, 10), mag: 1.0, constellation: 'Virgo' },
  { n: 34, name: 'Alkaid', ra: ra(13, 47, 32), dec: dec(49, 19), mag: 1.9, constellation: 'Ursa Major' },
  { n: 35, name: 'Hadar', ra: ra(14, 3, 49), dec: dec(-60, 22), mag: 0.6, constellation: 'Centaurus' },
  { n: 36, name: 'Menkent', ra: ra(14, 6, 41), dec: dec(-36, 22), mag: 2.1, constellation: 'Centaurus' },
  { n: 37, name: 'Arcturus', ra: ra(14, 15, 40), dec: dec(19, 11), mag: -0.1, constellation: 'Boötes', featured: true },
  { n: 38, name: 'Rigil Kentaurus', ra: ra(14, 39, 36), dec: dec(-60, 50), mag: -0.3, constellation: 'Centaurus' },
  { n: 39, name: 'Zubenelgenubi', ra: ra(14, 50, 53), dec: dec(-16, 2), mag: 2.8, constellation: 'Libra' },
  { n: 40, name: 'Kochab', ra: ra(14, 50, 42), dec: dec(74, 9), mag: 2.1, constellation: 'Ursa Minor' },
  { n: 41, name: 'Alphecca', ra: ra(15, 34, 41), dec: dec(26, 43), mag: 2.2, constellation: 'Corona Borealis' },
  { n: 42, name: 'Antares', ra: ra(16, 29, 24), dec: dec(-26, 26), mag: 1.0, constellation: 'Scorpius' },
  { n: 43, name: 'Atria', ra: ra(16, 48, 40), dec: dec(-69, 2), mag: 1.9, constellation: 'Triangulum Australe' },
  { n: 44, name: 'Sabik', ra: ra(17, 10, 23), dec: dec(-15, 43), mag: 2.4, constellation: 'Ophiuchus' },
  { n: 45, name: 'Shaula', ra: ra(17, 33, 36), dec: dec(-37, 6), mag: 1.6, constellation: 'Scorpius' },
  { n: 46, name: 'Rasalhague', ra: ra(17, 34, 56), dec: dec(12, 34), mag: 2.1, constellation: 'Ophiuchus' },
  { n: 47, name: 'Eltanin', ra: ra(17, 56, 36), dec: dec(51, 29), mag: 2.2, constellation: 'Draco' },
  { n: 48, name: 'Kaus Australis', ra: ra(18, 24, 10), dec: dec(-34, 23), mag: 1.8, constellation: 'Sagittarius' },
  { n: 49, name: 'Vega', ra: ra(18, 36, 56), dec: dec(38, 47), mag: 0.0, constellation: 'Lyra', featured: true },
  { n: 50, name: 'Nunki', ra: ra(18, 55, 16), dec: dec(-26, 18), mag: 2.0, constellation: 'Sagittarius' },
  { n: 51, name: 'Altair', ra: ra(19, 50, 47), dec: dec(8, 52), mag: 0.8, constellation: 'Aquila' },
  { n: 52, name: 'Peacock', ra: ra(20, 25, 39), dec: dec(-56, 44), mag: 1.9, constellation: 'Pavo' },
  { n: 53, name: 'Deneb', ra: ra(20, 41, 26), dec: dec(45, 17), mag: 1.3, constellation: 'Cygnus' },
  { n: 54, name: 'Enif', ra: ra(21, 44, 11), dec: dec(9, 53), mag: 2.4, constellation: 'Pegasus' },
  { n: 55, name: 'Al Na’ir', ra: ra(22, 8, 14), dec: dec(-46, 58), mag: 1.7, constellation: 'Grus' },
  { n: 56, name: 'Fomalhaut', ra: ra(22, 57, 39), dec: dec(-29, 37), mag: 1.2, constellation: 'Piscis Austrinus' },
  { n: 57, name: 'Markab', ra: ra(23, 4, 46), dec: dec(15, 12), mag: 2.5, constellation: 'Pegasus' },
]
