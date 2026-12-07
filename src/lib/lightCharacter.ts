/**
 * Turns a chart light characteristic ("Fl (2) W 10s", "Oc (2+1) WRG 12s",
 * "F W Fl 30s", "Alt W R 10s" …) into a timed pattern and a CSS @keyframes
 * rule, so each lantern pin flashes at its real cadence.
 */

const LAMP: Record<string, string> = {
  W: '#FFE7A3',
  R: '#FF5B4F',
  G: '#6BFFA8',
  Y: '#FFD54A',
  Bu: '#7FB8FF',
}
const COLOUR_NAME: Record<string, string> = { W: 'white', R: 'red', G: 'green', Y: 'yellow', Bu: 'blue' }

export interface LightPhase {
  level: number
  dur: number
  color: string
}

export interface LightPattern {
  key: string
  period: number
  phases: LightPhase[]
  color: string
  description: string
}

const cache = new Map<string, LightPattern>()

function hashKey(s: string) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return `kl-lc-${(h >>> 0).toString(36)}`
}

export function parseCharacter(character: string): LightPattern {
  const cached = cache.get(character)
  if (cached) return cached

  const ch = character.trim()
  const tokens = ch.replace(/\(.*?\)/g, ' ').split(/\s+/)
  const colourToken = tokens.find((t) => /^(?:[WRGY]|Bu)+$/.test(t) && t !== 'F') ?? 'W'
  const colours = colourToken.match(/Bu|[WRGY]/g) ?? ['W']
  const colourList = tokens.filter((t) => /^(?:[WRGY]|Bu)$/.test(t))
  const groupMatch = ch.match(/\(([\d+-]+)\)/)
  const groups = groupMatch ? groupMatch[1].split(/[+-]/).map(Number) : [1]
  const periodMatch = ch.match(/([\d.]+)\s*s\b/)
  const period = periodMatch ? Number(periodMatch[1]) : 4
  const c0 = LAMP[colours[0]] ?? LAMP.W
  const nFlashes = groups.reduce((a, b) => a + b, 0)
  const colourWords = colours.map((c) => COLOUR_NAME[c] ?? c).join('/')

  const phases: LightPhase[] = []
  let description = ''
  const dark = (dur: number) => phases.push({ level: 0, dur, color: c0 })
  const lit = (dur: number, level = 1, color = c0) => phases.push({ level, dur, color })

  if (/^F\s+(?:[WRGY]|Bu)+\s+Fl/.test(ch)) {
    // Fixed light with a brighter flash.
    const flash = Math.min(1, period * 0.1)
    lit(flash, 1)
    lit(period - flash, 0.35)
    description = `Steady ${colourWords} light with a brighter flash every ${period} seconds`
  } else if (/^F\b/.test(ch)) {
    // A fixed light burns at one constant intensity.
    lit(period, 0.8)
    description = `Fixed ${colourWords} light, burning steadily`
  } else if (/^Alt\b/.test(ch)) {
    const seq = colourList.length > 1 ? colourList : colours
    const slot = period / seq.length
    for (const c of seq) {
      lit(slot * 0.55, 1, LAMP[c] ?? c0)
      dark(slot * 0.45)
    }
    description = `Alternating ${seq.map((c) => COLOUR_NAME[c] ?? c).join(' and ')} every ${period} seconds`
  } else if (/^Oc\b/.test(ch)) {
    const eclipse = Math.min(1, period / (nFlashes * 4))
    let used = 0
    groups.forEach((g, gi) => {
      for (let i = 0; i < g; i++) {
        dark(eclipse)
        used += eclipse
        if (i < g - 1) {
          lit(eclipse)
          used += eclipse
        }
      }
      if (gi < groups.length - 1) {
        lit(eclipse * 2.5)
        used += eclipse * 2.5
      }
    })
    lit(Math.max(0.5, period - used))
    description =
      nFlashes > 1
        ? `${colourWords} light eclipsed in a group of ${groups.join(' + ')} every ${period} seconds`
        : `${colourWords} light, eclipsed once every ${period} seconds`
  } else if (/^Iso\b/.test(ch)) {
    lit(period / 2)
    dark(period / 2)
    description = `Isophase ${colourWords}: equal light and dark, ${period}-second period`
  } else if (/^(?:Q|VQ|UQ|IQ)\b/.test(ch)) {
    // Quick (60 a minute), very quick (120) and ultra quick (240); IQ is quick with regular eclipses.
    const kind = ch.match(/^(Q|VQ|UQ|IQ)/)![1]
    const cycle = kind === 'VQ' ? 0.5 : kind === 'UQ' ? 0.25 : 1
    const perMin = Math.round(60 / cycle)
    const name = kind === 'VQ' ? 'Very quick' : kind === 'UQ' ? 'Ultra quick' : kind === 'IQ' ? 'Interrupted quick' : 'Quick'
    const longFlash = /\+\s*LFl/.test(ch)
    if (periodMatch && (groupMatch || longFlash || kind === 'IQ')) {
      // A declared period: a group of quick flashes (or IQ's run), then dark until the period is up.
      const n = groupMatch ? groups[0] : Math.max(1, Math.floor((period * 0.6) / cycle))
      for (let i = 0; i < n; i++) {
        lit(cycle * 0.35)
        dark(cycle * 0.65)
      }
      let used = n * cycle
      if (longFlash) {
        lit(2)
        used += 2
      }
      dark(Math.max(0.4, period - used))
      description = groupMatch
        ? `${name}-flashing ${colourWords} in a group of ${groups[0]}${longFlash ? ' and a long flash' : ''} every ${period} seconds`
        : `${name}-flashing ${colourWords}, about ${perMin} flashes a minute, eclipsed every ${period} seconds`
    } else {
      // Continuous: one quick flash per cycle.
      lit(cycle * 0.35)
      dark(cycle * 0.65)
      description = `${name}-flashing ${colourWords}, about ${perMin} flashes a minute`
    }
  } else {
    // Fl, Gp Fl, LFl
    const long = /^LFl/.test(ch)
    const flash = long ? 2 : period <= 3 ? 0.3 : 0.5
    const gap = Math.min(1.2, Math.max(0.6, (period * 0.5) / Math.max(1, nFlashes)))
    let used = 0
    groups.forEach((g, gi) => {
      for (let i = 0; i < g; i++) {
        lit(flash)
        used += flash
        if (i < g - 1) {
          dark(gap)
          used += gap
        }
      }
      if (gi < groups.length - 1) {
        dark(gap * 2.2)
        used += gap * 2.2
      }
    })
    dark(Math.max(0.4, period - used))
    const kind = long ? 'long flash' : 'flash'
    description =
      nFlashes > 1
        ? `Group of ${groups.join(' + ')} ${colourWords} ${kind}es every ${period} seconds`
        : `One ${colourWords} ${kind} every ${period} seconds`
  }

  const total = phases.reduce((a, p) => a + p.dur, 0)
  const pattern: LightPattern = { key: hashKey(ch), period: total, phases, color: c0, description }
  cache.set(character, pattern)
  return pattern
}

function keyframesFor(p: LightPattern) {
  const frames: string[] = []
  let t = 0
  const pct = (x: number) => ((x / p.period) * 100).toFixed(3)
  for (const ph of p.phases) {
    const fade = Math.min(0.12, ph.dur * 0.25)
    frames.push(`${pct(t)}%{opacity:${ph.level};color:${ph.color}}`)
    frames.push(`${pct(t + ph.dur - fade)}%{opacity:${ph.level};color:${ph.color}}`)
    t += ph.dur
  }
  const first = p.phases[0]
  frames.push(`100%{opacity:${first.level};color:${first.color}}`)
  return `@keyframes ${p.key}{${frames.join('')}}`
}

const injected = new Set<string>()

/** Ensures the @keyframes rule exists and returns the CSS animation shorthand. */
export function lightAnimation(character: string): string {
  const p = parseCharacter(character)
  if (!injected.has(p.key)) {
    let el = document.getElementById('kl-light-keyframes') as HTMLStyleElement | null
    if (!el) {
      el = document.createElement('style')
      el.id = 'kl-light-keyframes'
      document.head.appendChild(el)
    }
    el.appendChild(document.createTextNode(keyframesFor(p)))
    injected.add(p.key)
  }
  return `${p.key} ${p.period}s linear infinite`
}

/** Brightness and colour of a pattern at a moment, for lights drawn on the map canvas. */
export function lightLevelAt(p: LightPattern, seconds: number): { level: number; color: string } {
  let t = ((seconds % p.period) + p.period) % p.period
  for (const ph of p.phases) {
    if (t < ph.dur) return { level: ph.level, color: ph.color }
    t -= ph.dur
  }
  const last = p.phases[p.phases.length - 1]
  return { level: last.level, color: last.color }
}

const KIND_NAME: [RegExp, string][] = [
  [/^Alt\b/i, 'Alternating'],
  [/^VQ\b/, 'Very quick flashing'],
  [/^UQ\b/, 'Ultra quick flashing'],
  [/^IQ\b/, 'Interrupted quick flashing'],
  [/^Q\b/, 'Quick flashing'],
  [/^LFl\b/, 'Long flashing'],
  [/^Fl\s*\(/, 'Group flashing'],
  [/^Fl\b/, 'Flashing'],
  [/^Oc\s*\(/, 'Group occulting'],
  [/^Oc\b/, 'Occulting'],
  [/^Iso\b/, 'Isophase'],
  [/^Mo\b/, 'Morse code'],
  [/^F\b/, 'Fixed'],
]
const COLOUR_WORD: Record<string, string> = { W: "White", R: "Red", G: "Green", Y: "Yellow", Bu: "Blue" }

/**
 * The chart notation split into the three things a navigator reads from it:
 * the kind of light, its period and its colours. "Fl (2) W 20s" gives
 * Group flashing (2), 20 s, White. Parts that cannot be read are left out.
 */
export function lightParts(character: string): { kind?: string; period?: string; colour?: string } {
  const c = character.trim()
  const kind = KIND_NAME.find(([re]) => re.test(c))?.[1]
  const group = c.match(/\(([\d+]+)\)/)?.[1]
  const period = c.match(/(\d+(?:\.\d+)?)\s*s\b/)?.[1]
  const colours = [...new Set((c.replace(/\([^)]*\)/g, ' ').match(/\b(Bu|W|R|G|Y)+\b/g) ?? []).flatMap((t) => t.match(/Bu|W|R|G|Y/g) ?? []))]
  return {
    kind: kind ? `${kind}${group ? ` (${group})` : ''}` : undefined,
    period: period ? `${period} s` : undefined,
    colour: colours.length ? colours.map((k) => COLOUR_WORD[k]).join(' & ') : undefined,
  }
}
