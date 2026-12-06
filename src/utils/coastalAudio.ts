import { persistedStore } from '../lib/persisted'

/**
 * The Nautical Watch Soundscape: a four-channel ambient mixer, synthesised
 * entirely with the Web Audio API (no sound files are downloaded).
 *
 *  1. Ocean Surf: looping brown noise through a low-pass filter, swelling and
 *     ebbing on two slow, out-of-step LFOs, with a band of pink-noise hiss for
 *     the wash running up the shingle.
 *  2. Distant Foghorn: every 40–70 seconds, two detuned low sawtooth tones (a
 *     diaphone's "bee-oh") through a muffling filter and a faint echo.
 *  3. Creaking Oak Hull & Rigging Wind: low resonant timber creaks (a stick-slip
 *     buzz through two wooden body resonances) every few seconds, over
 *     high-passed noise whistling in the shrouds as gusts come and go.
 *  4. Ship's Bell: an inharmonic bronze strike. With "Strike the watch" on,
 *     the half-hours are rung in pairs: one bell half an hour into a watch, up
 *     to eight bells at its end (4, 8 and 12 o'clock); in the last dog watch
 *     (18:00–20:00) the Royal Navy custom of 1, 2, 3 and then 8 bells is kept.
 *
 * Sound starts only from a tap (browsers require a gesture), fades in and out,
 * and goes quiet while the tab is hidden.
 */

export type Channel = 'surf' | 'horn' | 'hull' | 'bell'

export interface MixerSettings {
  surf: number
  horn: number
  hull: number
  bell: number
  /** Strike the half-hours of the watch while the soundscape plays. */
  watchBells: boolean
}

export const CHANNELS: { id: Channel; label: string; hint: string }[] = [
  { id: 'surf', label: 'Ocean Surf', hint: 'Swell and wash on the shingle' },
  { id: 'horn', label: 'Distant Foghorn', hint: 'A diaphone across the bay' },
  { id: 'hull', label: 'Oak Hull & Rigging', hint: 'Timber creaks, wind in the shrouds' },
  { id: 'bell', label: 'Ship’s Bell', hint: 'Watch bells on the half-hour' },
]

const DEFAULTS: MixerSettings = { surf: 0.8, horn: 0.6, hull: 0.45, bell: 0.6, watchBells: true }

const isLevel = (v: unknown) => typeof v === 'number' && v >= 0 && v <= 1
export const mixer = persistedStore<MixerSettings>(
  'kl.soundscape',
  DEFAULTS,
  (v): v is MixerSettings => {
    const m = v as MixerSettings
    return !!m && isLevel(m.surf) && isLevel(m.horn) && isLevel(m.hull) && isLevel(m.bell) && typeof m.watchBells === 'boolean'
  },
)

/** Each channel's full-scale gain: the mixer's sliders run from silence to this. */
const FULL: Record<Channel, number> = { surf: 1, horn: 1, hull: 0.9, bell: 0.5 }

let ctx: AudioContext | null = null
let master: GainNode | null = null
let bellBus: GainNode | null = null
const gains: Partial<Record<Channel, GainNode>> = {}
let hornTimer: number | undefined
let creakTimer: number | undefined
let watchTimer: number | undefined
let on = false
const listeners = new Set<() => void>()

const AudioCtor = () =>
  typeof window === 'undefined' ? undefined : (window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext)

function noiseBuffer(c: AudioContext, kind: 'brown' | 'pink', seconds = 6): AudioBuffer {
  const len = Math.floor(c.sampleRate * seconds)
  const buf = c.createBuffer(2, len, c.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch)
    if (kind === 'brown') {
      let last = 0
      for (let i = 0; i < len; i++) {
        last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02
        d[i] = last * 3.5
      }
    } else {
      // Paul Kellet's economy pink-noise filter.
      let b0 = 0
      let b1 = 0
      let b2 = 0
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1
        b0 = 0.99765 * b0 + w * 0.099046
        b1 = 0.963 * b1 + w * 0.2965164
        b2 = 0.57 * b2 + w * 1.0526913
        d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.11
      }
    }
    // Cross-fade the ends so the loop has no click.
    const fade = Math.floor(c.sampleRate * 0.05)
    for (let i = 0; i < fade; i++) {
      const k = i / fade
      d[i] = d[i] * k + d[len - fade + i] * (1 - k)
    }
  }
  return buf
}

function lfo(c: AudioContext, hz: number, depth: number, target: AudioParam) {
  const o = c.createOscillator()
  o.frequency.value = hz
  const g = c.createGain()
  g.gain.value = depth
  o.connect(g).connect(target)
  o.start()
}

function channelGain(c: AudioContext, ch: Channel, out: AudioNode): GainNode {
  const g = c.createGain()
  g.gain.value = mixer.get()[ch] * FULL[ch]
  g.connect(out)
  gains[ch] = g
  return g
}

function build(c: AudioContext) {
  master = c.createGain()
  master.gain.value = 0
  master.connect(c.destination)
  // The bell has its own bus, so "Ring Ship's Bell" sounds with the soundscape off.
  bellBus = c.createGain()
  bellBus.gain.value = 1
  bellBus.connect(c.destination)
  channelGain(c, 'bell', bellBus)
  const surf = channelGain(c, 'surf', master)
  channelGain(c, 'horn', master)
  const hull = channelGain(c, 'hull', master)

  // 1. The deep roll of the surf…
  const roll = c.createBufferSource()
  roll.buffer = noiseBuffer(c, 'brown')
  roll.loop = true
  const rollLp = c.createBiquadFilter()
  rollLp.type = 'lowpass'
  rollLp.frequency.value = 520
  const rollGain = c.createGain()
  rollGain.gain.value = 0.55
  roll.connect(rollLp).connect(rollGain).connect(surf)
  lfo(c, 0.083, 0.32, rollGain.gain) // a swell every twelve seconds
  lfo(c, 0.031, 180, rollLp.frequency) // the sea brightens and darkens slowly
  // …and the hiss of the wash running up the shingle.
  const wash = c.createBufferSource()
  wash.buffer = noiseBuffer(c, 'pink')
  wash.loop = true
  const washBp = c.createBiquadFilter()
  washBp.type = 'bandpass'
  washBp.frequency.value = 1400
  washBp.Q.value = 0.5
  const washGain = c.createGain()
  washGain.gain.value = 0.07
  wash.connect(washBp).connect(washGain).connect(surf)
  lfo(c, 0.083, 0.06, washGain.gain)
  roll.start()
  wash.start(c.currentTime + 2.7) // out of step with the roll, like a real beach

  // 3. Wind in the rigging: high-passed pink noise and a faint whistle, gusting.
  const wind = c.createBufferSource()
  wind.buffer = noiseBuffer(c, 'pink', 5)
  wind.loop = true
  const windHp = c.createBiquadFilter()
  windHp.type = 'highpass'
  windHp.frequency.value = 1900
  const whistle = c.createBiquadFilter()
  whistle.type = 'bandpass'
  whistle.frequency.value = 2600
  whistle.Q.value = 9
  const windGain = c.createGain()
  windGain.gain.value = 0.05
  const whistleGain = c.createGain()
  whistleGain.gain.value = 0.18
  wind.connect(windHp).connect(windGain).connect(hull)
  windHp.connect(whistle).connect(whistleGain).connect(windGain)
  lfo(c, 0.13, 0.035, windGain.gain) // gusts
  lfo(c, 0.07, 500, whistle.frequency) // the note in the shrouds rises and falls
  wind.start(c.currentTime + 1.3)
}

/** 2. One blast of the foghorn. */
function foghorn() {
  const c = ctx
  const out = gains.horn
  if (!c || !out) return
  const t = c.currentTime + 0.05
  const len = 2.6
  const env = c.createGain()
  env.gain.setValueAtTime(0, t)
  env.gain.linearRampToValueAtTime(0.11, t + 0.45)
  env.gain.setValueAtTime(0.11, t + len - 0.9)
  env.gain.linearRampToValueAtTime(0.0001, t + len + 1.1)
  const lp = c.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 420
  // A faint echo off the far shore.
  const delay = c.createDelay(2)
  delay.delayTime.value = 0.42
  const fb = c.createGain()
  fb.gain.value = 0.28
  env.connect(lp)
  lp.connect(out)
  lp.connect(delay)
  delay.connect(fb).connect(delay)
  delay.connect(out)
  for (const [f0, detune] of [
    [98, 0],
    [98, 7],
    [147, -5],
  ] as const) {
    const o = c.createOscillator()
    o.type = 'sawtooth'
    o.detune.value = detune
    // The "bee-oh": the pitch drops at the end of the blast.
    o.frequency.setValueAtTime(f0, t)
    o.frequency.setValueAtTime(f0, t + len - 0.7)
    o.frequency.exponentialRampToValueAtTime(f0 * 0.8, t + len + 0.4)
    o.connect(env)
    o.start(t)
    o.stop(t + len + 1.4)
  }
}

/** 3. A timber creak: a slow stick-slip buzz through the hull's two wooden resonances. */
function creak() {
  const c = ctx
  const out = gains.hull
  if (!c || !out) return
  const t = c.currentTime + 0.02
  const len = 0.35 + Math.random() * 0.7
  const o = c.createOscillator()
  o.type = 'sawtooth'
  const f0 = 18 + Math.random() * 14
  o.frequency.setValueAtTime(f0, t)
  o.frequency.linearRampToValueAtTime(f0 * (1.6 + Math.random()), t + len * 0.6)
  o.frequency.linearRampToValueAtTime(f0 * 1.1, t + len)
  const env = c.createGain()
  env.gain.setValueAtTime(0, t)
  env.gain.linearRampToValueAtTime(0.5, t + 0.06)
  env.gain.setValueAtTime(0.5, t + len * 0.7)
  env.gain.linearRampToValueAtTime(0.0001, t + len)
  const body = (f: number, q: number, g: number) => {
    const bp = c.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = f
    bp.Q.value = q
    const gg = c.createGain()
    gg.gain.value = g
    env.connect(bp).connect(gg).connect(out)
  }
  o.connect(env)
  const k = 0.85 + Math.random() * 0.3
  body(210 * k, 7, 0.55)
  body(470 * k, 9, 0.35)
  o.start(t)
  o.stop(t + len + 0.05)
}

/** The partials of a small bronze bell (hum, prime, tierce, quint, nominal and above): ratio, level, decay seconds. */
const BELL_PARTIALS: [number, number, number][] = [
  [0.5, 0.22, 4.2],
  [1, 1, 3.4],
  [1.19, 0.45, 2.4],
  [1.5, 0.3, 2],
  [2, 0.42, 1.7],
  [2.51, 0.22, 1.2],
  [2.66, 0.18, 1.05],
  [3.01, 0.14, 0.85],
  [4.1, 0.07, 0.5],
]

/** 4. One strike of the ship's bell at audio time `t`. */
function strike(t: number) {
  const c = ctx
  const out = gains.bell
  if (!c || !out) return
  const f = 880
  for (const [ratio, level, decay] of BELL_PARTIALS) {
    const o = c.createOscillator()
    o.frequency.value = f * ratio
    const g = c.createGain()
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(0.16 * level, t + 0.004)
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay)
    o.connect(g).connect(out)
    o.start(t)
    o.stop(t + decay + 0.05)
  }
  // The clapper's knock.
  const knock = c.createBufferSource()
  const len = Math.floor(c.sampleRate * 0.03)
  const buf = c.createBuffer(1, len, c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len)
  knock.buffer = buf
  const bp = c.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.value = 3200
  const kg = c.createGain()
  kg.gain.value = 0.08
  knock.connect(bp).connect(kg).connect(out)
  knock.start(t)
}

/** Bells for the half-hour that has just begun (1–8), as rung at sea. */
export function watchBellCount(d: Date): number {
  const half = Math.floor((d.getHours() * 60 + d.getMinutes()) / 30)
  // The last dog watch, 18:00–20:00: 1, 2, 3 bells, then 8 at 20:00 (Royal Navy custom).
  if (half >= 37 && half <= 39) return half - 36
  return half % 8 === 0 ? 8 : half % 8
}

const WORDS = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight']
export const bellsName = (n: number) => `${WORDS[n]} bell${n === 1 ? '' : 's'}`

/** The watch a time falls in. */
export function watchName(d: Date): string {
  const m = d.getHours() * 60 + d.getMinutes()
  if (m < 30) return 'the end of the first watch'
  if (m <= 240) return 'the middle watch'
  if (m <= 480) return 'the morning watch'
  if (m <= 720) return 'the forenoon watch'
  if (m <= 960) return 'the afternoon watch'
  if (m <= 1080) return 'the first dog watch'
  if (m <= 1200) return 'the last dog watch'
  return 'the first watch'
}

/** Strike `n` bells in pairs ("ding-ding, ding-ding, ding"). */
function ringBells(n: number) {
  const c = ctx
  if (!c) return
  let t = c.currentTime + 0.08
  for (let i = 0; i < n; i++) {
    strike(t)
    t += i % 2 === 0 ? 0.42 : 1.15
  }
}

function ensureContext(): AudioContext | null {
  if (ctx) return ctx
  const Ctor = AudioCtor()
  if (!Ctor) return null
  ctx = new Ctor()
  build(ctx)
  document.addEventListener('visibilitychange', onVisibility)
  return ctx
}

let lastRung: { n: number; at: number } | null = null
let ringToken = 0
export const lastBells = () => lastRung

/** Ring the bells for the present half-hour now (works with the soundscape off). Returns the count rung. */
export function ringShipsBell(now = new Date()): number {
  const c = ensureContext()
  if (!c) return 0
  void c.resume()
  const n = watchBellCount(now)
  ringBells(n)
  lastRung = { n, at: Date.now() }
  // With the soundscape off, let the context sleep again once the bells have died away.
  const token = ++ringToken
  window.setTimeout(() => {
    if (!on && token === ringToken) void ctx?.suspend()
  }, 9_000)
  for (const l of listeners) l()
  return n
}


function scheduleHorn(first = false) {
  window.clearTimeout(hornTimer)
  hornTimer = window.setTimeout(
    () => {
      if (on && document.visibilityState === 'visible' && mixer.get().horn > 0) foghorn()
      if (on) scheduleHorn()
    },
    first ? 9_000 : 40_000 + Math.random() * 30_000,
  )
}

function scheduleCreak(first = false) {
  window.clearTimeout(creakTimer)
  creakTimer = window.setTimeout(
    () => {
      if (on && document.visibilityState === 'visible' && mixer.get().hull > 0) {
        creak()
        // Timbers often answer each other.
        if (Math.random() < 0.35) window.setTimeout(() => on && creak(), 300 + Math.random() * 500)
      }
      if (on) scheduleCreak()
    },
    first ? 2_500 : 4_000 + Math.random() * 7_000,
  )
}

/** On the next half-hour of the visitor's clock, strike the watch. */
function scheduleWatch() {
  window.clearTimeout(watchTimer)
  if (!on || !mixer.get().watchBells) return
  const now = new Date()
  const next = new Date(now)
  next.setSeconds(0, 0)
  next.setMinutes(now.getMinutes() < 30 ? 30 : 60)
  watchTimer = window.setTimeout(
    () => {
      if (on && mixer.get().watchBells && document.visibilityState === 'visible') {
        const n = watchBellCount(new Date())
        ringBells(n)
        lastRung = { n, at: Date.now() }
        for (const l of listeners) l()
      }
      scheduleWatch()
    },
    Math.max(500, next.getTime() - now.getTime() + 200),
  )
}

function fadeTo(v: number, seconds: number) {
  if (!ctx || !master) return
  const now = ctx.currentTime
  master.gain.cancelScheduledValues(now)
  master.gain.setValueAtTime(master.gain.value, now)
  master.gain.linearRampToValueAtTime(v, now + seconds)
}

const onVisibility = () => {
  if (!ctx || !on) return
  if (document.visibilityState === 'hidden') void ctx.suspend()
  else void ctx.resume()
}

// The mixer's sliders, applied as they move.
let prevWatch = mixer.get().watchBells
mixer.subscribe(() => {
  const m = mixer.get()
  if (ctx) {
    for (const ch of ['surf', 'horn', 'hull', 'bell'] as Channel[]) {
      const g = gains[ch]
      if (!g) continue
      g.gain.cancelScheduledValues(ctx.currentTime)
      g.gain.setValueAtTime(g.gain.value, ctx.currentTime)
      g.gain.linearRampToValueAtTime(m[ch] * FULL[ch], ctx.currentTime + 0.25)
    }
  }
  if (m.watchBells !== prevWatch) {
    prevWatch = m.watchBells
    scheduleWatch()
  }
})

export function setLevel(ch: Channel, v: number) {
  mixer.set((m) => ({ ...m, [ch]: Math.max(0, Math.min(1, v)) }))
}

/** The soundscape as a whole: on or off. */
export const ambience = {
  get: () => on,
  subscribe(fn: () => void) {
    listeners.add(fn)
    return () => void listeners.delete(fn)
  },
  /** Must be called from a user gesture the first time. */
  set(next: boolean) {
    if (next === on) return
    if (next && !AudioCtor()) return
    on = next
    if (on) {
      const c = ensureContext()!
      void c.resume()
      fadeTo(0.5, 2.5)
      scheduleHorn(true)
      scheduleCreak(true)
      scheduleWatch()
    } else {
      window.clearTimeout(hornTimer)
      window.clearTimeout(creakTimer)
      window.clearTimeout(watchTimer)
      fadeTo(0, 1.2)
      const c = ctx
      window.setTimeout(() => {
        if (!on) void c?.suspend()
      }, 1400)
    }
    for (const l of listeners) l()
  },
  supported: () => typeof window !== 'undefined' && ('AudioContext' in window || 'webkitAudioContext' in window),
}
