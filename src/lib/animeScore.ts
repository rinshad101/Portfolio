'use client'

/**
 * Soundtrack for the anime opening (/intro): an original 150 BPM anime-rock cue in E minor
 * (drums, driving bass, distorted power chords, arpeggios, a lead hook) plus sword slashes,
 * impacts, whooshes and risers. Everything is synthesized with the Web Audio API and scheduled
 * on the audio clock up front, so it stays tight however busy the page is.
 *
 * Separate from the home intro's score (introScore.ts), which is left untouched.
 */
import { getAudioContext } from './sound'

export const OP_BPM = 150
/** One beat in seconds. The opening's scenes are cut on this grid. */
export const OP_BEAT = 60 / OP_BPM
/** Beat where the final impact lands and the title card appears. */
export const OP_FINALE = 44
/** Total length of the score in beats (the finale chord rings out after the hit). */
export const OP_LENGTH = 54

export interface OpeningScore {
  /** Where the reel should be, read from the audio clock. */
  time: () => number
  /** Fades out in ~0.2s. */
  stop: () => void
}

// ── Notes (Hz) ──
const N = {
  E1: 41.2, G1: 49, A1: 55, B1: 61.74, C2: 65.41, D2: 73.42, E2: 82.41,
  B2: 123.47, C3: 130.81, D3: 146.83, E3: 164.81, Fs3: 185, G3: 196, A3: 220, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, Fs4: 369.99, G4: 392, A4: 440, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, Fs5: 739.99, G5: 783.99, A5: 880, B5: 987.77,
}

type Chord = { bass: number; tones: number[] }
const Em: Chord = { bass: N.E2, tones: [N.E3, N.B3, N.E4] }
const C: Chord = { bass: N.C2, tones: [N.C3, N.G3, N.C4] }
const G: Chord = { bass: N.G1 * 2, tones: [N.G3, N.D4, N.G4] }
const D: Chord = { bass: N.D2, tones: [N.D3, N.A3, N.D4] }
const Bm: Chord = { bass: N.B1, tones: [N.B2, N.Fs3, N.B3] }

/** Chord for the bar (4 beats) that starts at `beat`. */
function chordAt(beat: number): Chord {
  const prog = [Em, C, G, D]
  return prog[Math.floor(beat / 4) % prog.length]!
}

/** The hook: [beat offset in a 8-beat phrase, note, length in beats]. */
const HOOK: Array<[number, number, number]> = [
  [0, N.E5, 0.5], [0.5, N.G5, 0.5], [1, N.B5, 1], [2, N.A5, 0.5], [2.5, N.G5, 0.5], [3, N.E5, 1],
  [4, N.D5, 0.5], [4.5, N.E5, 0.5], [5, N.G5, 0.75], [5.75, N.A5, 0.25], [6, N.B5, 0.5], [6.5, N.A5, 0.5], [7, N.G5, 1],
]

export function playOpeningScore(from = 0): OpeningScore | null {
  let ac: AudioContext
  try {
    ac = getAudioContext()
  } catch {
    return null
  }

  // ── Mix: sources → master → compressor → out, with a reverb send ──
  const master = ac.createGain()
  master.gain.value = 0.6
  const comp = ac.createDynamicsCompressor()
  comp.threshold.value = -16
  comp.ratio.value = 5
  comp.attack.value = 0.003
  comp.release.value = 0.18
  master.connect(comp).connect(ac.destination)

  const verb = ac.createConvolver()
  verb.buffer = impulse(ac, 2.6)
  const wet = ac.createGain()
  wet.gain.value = 0.28
  verb.connect(wet).connect(master)

  // Guitar-ish distortion bus for the power chords.
  const drive = ac.createWaveShaper()
  drive.curve = distortionCurve(28)
  drive.oversample = '4x'
  const ampLP = ac.createBiquadFilter()
  ampLP.type = 'lowpass'
  ampLP.frequency.value = 3200
  const ampGain = ac.createGain()
  ampGain.gain.value = 0.16
  drive.connect(ampLP).connect(ampGain)
  ampGain.connect(master)
  ampGain.connect(verb)

  const noise = whiteNoise(ac)
  const t0 = ac.currentTime + 0.06 - from
  const T = (beat: number) => t0 + beat * OP_BEAT
  const sources: AudioScheduledSourceNode[] = []

  /** Schedule only what is still ahead of the playhead. */
  const at = (beat: number, fn: (t: number) => void) => {
    const t = T(beat)
    if (t >= ac.currentTime + 0.01) fn(t)
  }

  // ── Instruments ──
  const env = (g: GainNode, t: number, peak: number, attack: number, decay: number) => {
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(peak, t + attack)
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay)
  }
  const osc = (type: OscillatorType, f: number, t: number, len: number) => {
    const o = ac.createOscillator()
    o.type = type
    o.frequency.setValueAtTime(f, t)
    o.start(t)
    o.stop(t + len + 0.05)
    sources.push(o)
    return o
  }
  const noiseSrc = (t: number, len: number) => {
    const s = ac.createBufferSource()
    s.buffer = noise
    s.loop = true
    s.start(t)
    s.stop(t + len + 0.05)
    sources.push(s)
    return s
  }

  const kick = (t: number, level = 1) => {
    const o = osc('sine', 160, t, 0.4)
    o.frequency.exponentialRampToValueAtTime(42, t + 0.12)
    const g = ac.createGain()
    env(g, t, 0.95 * level, 0.002, 0.34)
    o.connect(g).connect(master)
    const c = noiseSrc(t, 0.02)
    const hp = ac.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 3000
    const cg = ac.createGain()
    env(cg, t, 0.18 * level, 0.001, 0.015)
    c.connect(hp).connect(cg).connect(master)
  }

  const snare = (t: number, level = 1) => {
    const n = noiseSrc(t, 0.25)
    const bp = ac.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 1900
    bp.Q.value = 0.8
    const g = ac.createGain()
    env(g, t, 0.5 * level, 0.002, 0.18)
    n.connect(bp).connect(g)
    g.connect(master)
    g.connect(verb)
    const o = osc('triangle', 210, t, 0.12)
    o.frequency.exponentialRampToValueAtTime(140, t + 0.1)
    const og = ac.createGain()
    env(og, t, 0.3 * level, 0.002, 0.1)
    o.connect(og).connect(master)
  }

  const hat = (t: number, open = false, level = 1) => {
    const n = noiseSrc(t, open ? 0.3 : 0.06)
    const hp = ac.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 8000
    const g = ac.createGain()
    env(g, t, 0.14 * level, 0.001, open ? 0.25 : 0.04)
    n.connect(hp).connect(g).connect(master)
  }

  const crash = (t: number, level = 1) => {
    const n = noiseSrc(t, 2)
    const hp = ac.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 4500
    const g = ac.createGain()
    env(g, t, 0.3 * level, 0.003, 1.8)
    n.connect(hp).connect(g)
    g.connect(master)
    g.connect(verb)
  }

  const bass = (t: number, f: number, len: number) => {
    const o = osc('sawtooth', f, t, len)
    const lp = ac.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.setValueAtTime(900, t)
    lp.frequency.exponentialRampToValueAtTime(240, t + len)
    const g = ac.createGain()
    env(g, t, 0.32, 0.005, len)
    o.connect(lp).connect(g).connect(master)
    const sub = osc('sine', f / 2, t, len)
    const sg = ac.createGain()
    env(sg, t, 0.28, 0.005, len)
    sub.connect(sg).connect(master)
  }

  /** Power chord: detuned saws through the drive bus. */
  const power = (t: number, ch: Chord, len: number, level = 1) => {
    const g = ac.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(level, t + 0.01)
    g.gain.setValueAtTime(level, t + len * 0.7)
    g.gain.exponentialRampToValueAtTime(0.0001, t + len)
    g.connect(drive)
    for (const f of ch.tones) {
      for (const det of [-7, 7]) {
        const o = osc('sawtooth', f, t, len)
        o.detune.value = det
        o.connect(g)
      }
    }
  }

  const pad = (t: number, tones: number[], len: number, level = 0.06) => {
    const lp = ac.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 1400
    const g = ac.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(level, t + len * 0.35)
    g.gain.exponentialRampToValueAtTime(0.0001, t + len)
    lp.connect(g)
    g.connect(master)
    g.connect(verb)
    for (const f of tones) {
      for (const det of [-10, 0, 10]) {
        const o = osc('sawtooth', f, t, len)
        o.detune.value = det
        o.connect(lp)
      }
    }
  }

  const pluck = (t: number, f: number, level = 0.09) => {
    const o = osc('square', f, t, 0.18)
    const lp = ac.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.setValueAtTime(4000, t)
    lp.frequency.exponentialRampToValueAtTime(600, t + 0.15)
    const g = ac.createGain()
    env(g, t, level, 0.002, 0.15)
    o.connect(lp).connect(g)
    g.connect(master)
    g.connect(verb)
  }

  const lead = (t: number, f: number, len: number) => {
    const o = osc('sawtooth', f, t, len)
    const o2 = osc('square', f * 2, t, len)
    const lfo = osc('sine', 6, t, len)
    const depth = ac.createGain()
    depth.gain.setValueAtTime(0, t)
    depth.gain.linearRampToValueAtTime(f * 0.012, t + Math.min(len, 0.25))
    lfo.connect(depth)
    depth.connect(o.frequency)
    depth.connect(o2.frequency)
    const lp = ac.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 3600
    const g = ac.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.11, t + 0.015)
    g.gain.setValueAtTime(0.1, t + len * 0.8)
    g.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.08)
    const g2 = ac.createGain()
    g2.gain.value = 0.25
    o.connect(lp)
    o2.connect(g2).connect(lp)
    lp.connect(g)
    g.connect(master)
    g.connect(verb)
  }

  /** Sword "shing": a fast noise sweep plus inharmonic metal ringing. */
  const slash = (t: number, level = 1) => {
    const n = noiseSrc(t, 0.35)
    const bp = ac.createBiquadFilter()
    bp.type = 'bandpass'
    bp.Q.value = 2
    bp.frequency.setValueAtTime(1200, t)
    bp.frequency.exponentialRampToValueAtTime(9000, t + 0.18)
    const g = ac.createGain()
    env(g, t, 0.45 * level, 0.004, 0.26)
    n.connect(bp).connect(g)
    g.connect(master)
    g.connect(verb)
    for (const f of [2637, 3951, 5274, 6645]) {
      const o = osc('sine', f, t + 0.04, 0.9)
      const og = ac.createGain()
      env(og, t + 0.04, 0.035 * level, 0.002, 0.85)
      o.connect(og)
      og.connect(master)
      og.connect(verb)
    }
  }

  /** Big cinematic hit: sub drop + noise burst + crash. */
  const impact = (t: number, level = 1) => {
    const o = osc('sine', 110, t, 1.6)
    o.frequency.exponentialRampToValueAtTime(28, t + 1.2)
    const g = ac.createGain()
    env(g, t, 1 * level, 0.003, 1.5)
    o.connect(g).connect(master)
    const n = noiseSrc(t, 0.5)
    const lp = ac.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.setValueAtTime(5000, t)
    lp.frequency.exponentialRampToValueAtTime(200, t + 0.4)
    const ng = ac.createGain()
    env(ng, t, 0.6 * level, 0.002, 0.45)
    n.connect(lp).connect(ng)
    ng.connect(master)
    ng.connect(verb)
    crash(t, level)
  }

  const whoosh = (t: number, len: number, level = 1) => {
    const n = noiseSrc(t, len)
    const bp = ac.createBiquadFilter()
    bp.type = 'bandpass'
    bp.Q.value = 1.2
    bp.frequency.setValueAtTime(300, t)
    bp.frequency.exponentialRampToValueAtTime(4000, t + len * 0.7)
    const g = ac.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.3 * level, t + len * 0.6)
    g.gain.exponentialRampToValueAtTime(0.0001, t + len)
    n.connect(bp).connect(g)
    g.connect(master)
    g.connect(verb)
  }

  const riser = (t: number, len: number, level = 1) => {
    whoosh(t, len, level * 0.9)
    const o = osc('sawtooth', 110, t, len)
    o.frequency.exponentialRampToValueAtTime(1760, t + len)
    const lp = ac.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.setValueAtTime(400, t)
    lp.frequency.exponentialRampToValueAtTime(6000, t + len)
    const g = ac.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.09 * level, t + len)
    g.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.05)
    o.connect(lp).connect(g).connect(master)
  }

  /** Short metallic stab for letter slams and stamps. */
  const stab = (t: number, ch: Chord, level = 1) => {
    power(t, ch, OP_BEAT * 0.45, 0.9 * level)
    kick(t, 0.7 * level)
  }

  // ── Arrangement (beats) ──
  /** A bar of full groove starting at `b`. */
  const grooveBar = (b: number, opts: { lead?: boolean; arp?: boolean; chords?: boolean } = {}) => {
    const ch = chordAt(b)
    for (let i = 0; i < 4; i++) {
      at(b + i, (t) => kick(t))
      if (i % 2 === 1) at(b + i, (t) => snare(t))
      at(b + i + 0.5, (t) => hat(t, i === 3))
      at(b + i, (t) => hat(t, false, 0.6))
      // Driving eighth-note bass.
      at(b + i, (t) => bass(t, ch.bass, OP_BEAT * 0.45))
      at(b + i + 0.5, (t) => bass(t, ch.bass, OP_BEAT * 0.45))
    }
    if (opts.chords !== false) at(b, (t) => power(t, ch, OP_BEAT * 4, 0.9))
    if (opts.arp) {
      const notes = [ch.tones[0]! * 2, ch.tones[1]! * 2, ch.tones[2]! * 2, ch.tones[1]! * 2]
      for (let s = 0; s < 16; s++) at(b + s * 0.25, (t) => pluck(t, notes[s % 4]!, 0.05))
    }
  }

  // 0–4: cold open. Slash, boom, a heartbeat under a dark pad.
  at(0, (t) => pad(t, [N.E3, N.B3, N.G4], OP_BEAT * 8, 0.05))
  at(0.5, (t) => slash(t))
  at(1, (t) => impact(t, 0.7))
  at(2.5, (t) => kick(t, 0.5))
  at(2.85, (t) => kick(t, 0.4))
  at(3.5, (t) => kick(t, 0.5))
  at(3.85, (t) => kick(t, 0.4))

  // 4–8: build. Arpeggio and a rising snare roll into the drop.
  for (let s = 0; s < 16; s++) {
    const notes = [N.E4, N.G4, N.B4, N.E5]
    at(4 + s * 0.25, (t) => pluck(t, notes[s % 4]!, 0.04 + s * 0.003))
  }
  at(4, (t) => whoosh(t, OP_BEAT * 2, 0.7))
  at(5, (t) => bass(t, N.E2, OP_BEAT * 3))
  at(6, (t) => riser(t, OP_BEAT * 2))
  for (let s = 0; s < 8; s++) at(6 + s * 0.25, (t) => snare(t, 0.25 + s * 0.08))

  // 8–14: the drop. Each letter of the name slams on a half beat.
  at(8, (t) => impact(t))
  for (let i = 0; i < 7; i++) at(8 + i * 0.5, (t) => stab(t, i % 2 ? Em : Bm, 0.8))
  at(11.5, (t) => slash(t, 0.7))
  grooveBar(12, { arp: true })

  // 14–24: abilities. Full groove with the hook; whooshes as panels slide in.
  grooveBar(16, { lead: true, arp: true })
  grooveBar(20, { arp: true })
  at(14, (t) => whoosh(t, OP_BEAT, 0.9))
  at(16, (t) => whoosh(t, OP_BEAT, 0.9))
  at(18, (t) => whoosh(t, OP_BEAT, 0.9))
  for (const [o, f, len] of HOOK) at(16 + o, (t) => lead(t, f, len * OP_BEAT))
  // Limit break: riser into a hit on 24.
  at(20, (t) => riser(t, OP_BEAT * 4, 1.1))
  for (let s = 0; s < 12; s++) at(22 + s * (1 / 6), (t) => snare(t, 0.3 + s * 0.05))

  // 24–32: word storm. A chord stab + crash on every beat.
  for (let i = 0; i < 8; i++) {
    const ch = chordAt(24 + i * 2)
    at(24 + i, (t) => {
      stab(t, ch)
      hat(t, true, 0.8)
      if (i % 2 === 0) crash(t, 0.45)
      else snare(t)
    })
    at(24 + i + 0.5, (t) => {
      kick(t, 0.6)
      bass(t, ch.bass, OP_BEAT * 0.45)
    })
  }

  // 32–40: missions. Groove + hook again; a stamp hit for each "cleared".
  grooveBar(32, { lead: true })
  grooveBar(36, { arp: true })
  for (const [o, f, len] of HOOK) at(32 + o, (t) => lead(t, f, len * OP_BEAT))
  for (const b of [32, 34, 36]) at(b, (t) => slash(t, 0.6))
  for (const b of [33, 35, 37]) at(b, (t) => impact(t, 0.45))

  // 40–44: breakdown. Drums drop, pad swells, an accelerating roll.
  at(40, (t) => pad(t, [N.C4, N.E4, N.G4, N.B4], OP_BEAT * 4, 0.07))
  at(40, (t) => bass(t, N.C2, OP_BEAT * 4))
  at(40, (t) => riser(t, OP_BEAT * 4, 1.2))
  for (let s = 0; s < 8; s++) at(42 + s * 0.25, (t) => snare(t, 0.35 + s * 0.07))
  for (let s = 0; s < 4; s++) at(43 + s * 0.25, (t) => kick(t, 0.5 + s * 0.12))

  // 44: the final hit, then the chord rings out.
  at(OP_FINALE, (t) => {
    impact(t, 1.2)
    slash(t, 0.8)
    power(t, Em, OP_BEAT * 8, 1)
    bass(t, N.E2, OP_BEAT * 6)
    pad(t, [N.E4, N.G4, N.B4, N.E5], OP_BEAT * 10, 0.06)
  })
  at(OP_FINALE + 2, (t) => pluck(t, N.B5, 0.05))
  at(OP_FINALE + 2.5, (t) => pluck(t, N.E5 * 2, 0.04))

  let stopped = false
  return {
    time: () => ac.currentTime - t0,
    stop: () => {
      if (stopped) return
      stopped = true
      const now = ac.currentTime
      master.gain.cancelScheduledValues(now)
      master.gain.setValueAtTime(master.gain.value, now)
      master.gain.linearRampToValueAtTime(0, now + 0.2)
      window.setTimeout(() => {
        for (const s of sources) {
          try {
            s.stop()
          } catch {
            /* already stopped */
          }
        }
        comp.disconnect()
      }, 300)
    },
  }
}

function whiteNoise(ac: AudioContext): AudioBuffer {
  const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return buf
}

function impulse(ac: AudioContext, seconds: number): AudioBuffer {
  const len = Math.floor(ac.sampleRate * seconds)
  const buf = ac.createBuffer(2, len, ac.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3)
  }
  return buf
}

function distortionCurve(amount: number): Float32Array<ArrayBuffer> {
  const n = 1024
  const curve = new Float32Array(new ArrayBuffer(n * 4))
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1
    curve[i] = ((1 + amount) * x) / (1 + amount * Math.abs(x))
  }
  return curve
}
