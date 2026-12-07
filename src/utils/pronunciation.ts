/**
 * Pronunciation helper for names in the Reading Drawer: a curated phonetic
 * respelling for names that trip readers up, spoken with the browser's own
 * speech synthesis (Web Speech API). No audio files and no network.
 *
 * Respellings use plain English syllables, stressed syllable in capitals.
 * `say` is what the speech engine reads: the respelling, which an English voice
 * pronounces better than the original spelling.
 */

export interface Pronunciation {
  /** Shown beside the name, e.g. "SKERR-ee-vor". */
  phonetic: string
  /** Language of the name, for the note. */
  lang: string
  /** What the speech engine reads. */
  say: string
  /** A short note, such as a local form. */
  note?: string
}

const P = (phonetic: string, lang: string, note?: string): Pronunciation => ({ phonetic, lang, say: phonetic.replace(/-/g, ' ').toLowerCase(), note })

/** Keys are matched against the title, accents and case ignored. */
const CURATED: [string, Pronunciation][] = [
  ['skerryvore', P('SKERR-ee-vor', 'Scottish Gaelic', 'From Sgeir Mhòr, “the great skerry”')],
  ['eckmuhl', P('ek-MOOL', 'French', 'Phare d’Eckmühl: far dek-MOOL')],
  ['ar-men', P('ar-MEN', 'Breton', 'Phare d’Ar-Men: far dar-MEN; Ar Men is Breton for “the rock”')],
  ['anse aux meadows', P('LAHNSS oh MED-ohz', 'French and English', 'Locally often “LAN-see MED-ohz”')],
  ['rapa nui', P('RAH-pah NOO-ee', 'Rapa Nui')],
  ['hokule', P('hoh-koo-LEH-ah', 'Hawaiian', 'The ʻokina (ʻ) is a glottal stop, a catch in the voice')],
  ['agulhas', P('ah-GOOL-yahs', 'Portuguese')],
  ['tourlitis', P('toor-LEE-tees', 'Greek')],
  ['bell rock', P('BELL ROCK', 'English', 'Also called the Inchcape Rock')],
  ['minots', P('MY-nuts', 'English (New England)', 'Minots Ledge: MY-nuts ledge')],
  ['reykjavik', P('RAYK-yah-veek', 'Icelandic')],
  ['torshavn', P('TOWRSH-hown', 'Faroese')],
  ['brattahl', P('BRAHT-tah-leeth', 'Old Norse')],
  ['ushuaia', P('oo-SWY-ah', 'Spanish')],
]

const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[ʻ’'`]/g, '').toLowerCase()

/** The curated pronunciation for a name, if there is one. */
export function pronunciationFor(name: string): Pronunciation | null {
  const n = fold(name)
  for (const [key, p] of CURATED) if (n.includes(fold(key))) return p
  return null
}

/** Whether a name looks foreign enough to be worth hearing: accents, an ʻokina, or a French or Celtic form. */
export function worthHearing(name: string): boolean {
  return /[^\u0000-\u007f]/.test(name.replace(/[’‘“”–—]/g, '')) || /\b(phare|d’|d'|l’|l'|eilean|sgeir|ynys|enez|fjord|fjörður)\b/i.test(name)
}

export const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined'

/** Speaks a name: the curated respelling when there is one, else the name itself. */
export function speakName(name: string) {
  if (!canSpeak()) return
  const p = pronunciationFor(name)
  const u = new SpeechSynthesisUtterance(p ? p.say : name)
  u.lang = 'en-US'
  u.rate = 0.85
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(u)
}
