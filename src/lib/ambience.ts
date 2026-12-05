/**
 * "Coastal Ambience": gentle surf and a distant foghorn, synthesised entirely
 * with the Web Audio API (no sound files are downloaded).
 *
 *  - Surf: looping brown noise through a low-pass filter, swelling and ebbing on
 *    two slow, out-of-step LFOs, with a pink-ish band of hiss for the wash.
 *  - Foghorn: every 40–70 seconds, two detuned low sawtooth tones (a diaphone's
 *    "bee-oh") through a muffling filter and a faint echo, as if from across a bay.
 *
 * It starts only from a tap (browsers require a gesture), fades in and out, and
 * goes quiet while the tab is hidden.
 */

let ctx: AudioContext | null = null
let master: GainNode | null = null
let hornTimer: number | undefined
let on = false
const listeners = new Set<() => void>()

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

function build(c: AudioContext): GainNode {
  const out = c.createGain()
  out.gain.value = 0
  out.connect(c.destination)

  // The deep roll of the surf.
  const roll = c.createBufferSource()
  roll.buffer = noiseBuffer(c, 'brown')
  roll.loop = true
  const rollLp = c.createBiquadFilter()
  rollLp.type = 'lowpass'
  rollLp.frequency.value = 520
  const rollGain = c.createGain()
  rollGain.gain.value = 0.55
  roll.connect(rollLp).connect(rollGain).connect(out)
  lfo(c, 0.083, 0.32, rollGain.gain) // a swell every twelve seconds
  lfo(c, 0.031, 180, rollLp.frequency) // the sea brightens and darkens slowly

  // The hiss of the wash running up the shingle.
  const wash = c.createBufferSource()
  wash.buffer = noiseBuffer(c, 'pink')
  wash.loop = true
  const washBp = c.createBiquadFilter()
  washBp.type = 'bandpass'
  washBp.frequency.value = 1400
  washBp.Q.value = 0.5
  const washGain = c.createGain()
  washGain.gain.value = 0.07
  wash.connect(washBp).connect(washGain).connect(out)
  lfo(c, 0.083, 0.06, washGain.gain)

  roll.start()
  wash.start(c.currentTime + 2.7) // out of step with the roll, like a real beach
  return out
}

function foghorn() {
  if (!ctx || !master) return
  const c = ctx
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
  lp.connect(master)
  lp.connect(delay)
  delay.connect(fb).connect(delay)
  delay.connect(master)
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

function scheduleHorn(first = false) {
  window.clearTimeout(hornTimer)
  hornTimer = window.setTimeout(
    () => {
      if (on && document.visibilityState === 'visible') foghorn()
      if (on) scheduleHorn()
    },
    first ? 9_000 : 40_000 + Math.random() * 30_000,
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

export const ambience = {
  get: () => on,
  subscribe(fn: () => void) {
    listeners.add(fn)
    return () => void listeners.delete(fn)
  },
  /** Must be called from a user gesture the first time. */
  set(next: boolean) {
    if (next === on) return
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (next && !Ctor) return
    on = next
    if (on) {
      if (!ctx) {
        ctx = new Ctor!()
        master = build(ctx)
        document.addEventListener('visibilitychange', onVisibility)
      }
      void ctx.resume()
      fadeTo(0.5, 2.5)
      scheduleHorn(true)
    } else {
      window.clearTimeout(hornTimer)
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
