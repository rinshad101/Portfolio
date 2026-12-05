'use client'

/**
 * The intro's soundtrack: an original 120 BPM groove (808 bass, claps, hats, pads) plus sound effects,
 * all synthesized with the Web Audio API, so there are no audio files to download.
 *
 * Everything is scheduled on the audio clock up front, so the music stays tight however busy the page is.
 * The scenes in IntroStory are timed to the same grid: one beat = 0.5s, counted from the "drop".
 */
import { getAudioContext } from './sound'

/** Reel-relative times (seconds) that the score follows. */
export interface ScoreMarks {
  /** One entry per HELLO letter. */
  typing: number[]
  /** HELLO's selection frame snaps on. */
  snap: number
  /** The outline starts drawing: the beat drops here and beat 0 of the grid starts. */
  drop: number
}

const BEAT = 0.5

/** "How I work" steps light up one per beat from PROCESS_BEAT; the finale lands on FINALE_BEAT. Shared with IntroStory. */
export const PROCESS_BEAT = 16
export const FINALE_BEAT = 22
const STEP = BEAT / 4

// A natural minor, as Hz.
const A1 = 55
const F1 = 43.65
const G1 = 49
const C2 = 65.41
const A3 = 220
const C4 = 261.63
const E4 = 329.63
const G4 = 392
const B4 = 493.88
const A4 = 440
const C5 = 523.25
const D5 = 587.33
const E5 = 659.25
const G5 = 783.99
const A5 = 880

/**
 * A running score. `time()` is where the reel should be, read from the audio clock, so the visuals can follow
 * the music like a video player does; `stop()` fades out in ~0.15s.
 */
export interface IntroScore {
  time: () => number
  stop: () => void
}

/** Starts the score as if the reel were at `from` seconds. */
export function playIntroScore(marks: ScoreMarks, from = 0): IntroScore | null {
  let ac: AudioContext
  try {
    ac = getAudioContext()
  } catch {
    return null
  }

  // ── Mix bus: everything → master → gentle compressor → speakers, with a reverb send ──
  const master = ac.createGain()
  master.gain.value = 0.55
  const comp = ac.createDynamicsCompressor()
  comp.threshold.value = -14
  comp.ratio.value = 4
  comp.attack.value = 0.004
  comp.release.value = 0.2
  master.connect(comp).connect(ac.destination)

  const reverb = ac.createConvolver()
  reverb.buffer = impulse(ac, 2.2)
  const wet = ac.createGain()
  wet.gain.value = 0.3
  reverb.connect(wet).connect(master)

  const noise = whiteNoise(ac)
  const grit = ac.createWaveShaper()
  grit.curve = saturation(2.2)
  grit.connect(master)

  // Reel time → audio time. Cues that fall before `from` are skipped.
  const t0 = ac.currentTime + 0.06 - from
  const at = (reelTime: number, play: (t: number) => void) => {
    if (reelTime >= from - 0.005) play(t0 + reelTime)
  }

  /* ───────────── Instruments ───────────── */

  const env = (g: GainNode, t: number, peak: number, attack: number, decay: number) => {
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(peak, t + attack)
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay)
  }

  const noiseSrc = (t: number, dur: number) => {
    const src = ac.createBufferSource()
    src.buffer = noise
    src.loop = true
    src.start(t, Math.random())
    src.stop(t + dur + 0.05)
    return src
  }

  /** 808: a sine that drops onto its pitch, lightly saturated. */
  const kick = (t: number, freq = A1, len = 0.55, level = 0.9) => {
    const osc = ac.createOscillator()
    const g = ac.createGain()
    osc.frequency.setValueAtTime(freq * 3, t)
    osc.frequency.exponentialRampToValueAtTime(freq, t + 0.05)
    env(g, t, level, 0.004, len)
    osc.connect(g).connect(grit)
    osc.start(t)
    osc.stop(t + len + 0.05)
  }

  const clap = (t: number, level = 0.35) => {
    const src = noiseSrc(t, 0.3)
    const bp = ac.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 1600
    bp.Q.value = 0.9
    const g = ac.createGain()
    g.gain.setValueAtTime(0.0001, t)
    for (let i = 0; i < 3; i++) {
      g.gain.linearRampToValueAtTime(level, t + i * 0.011 + 0.001)
      g.gain.exponentialRampToValueAtTime(level * 0.2, t + i * 0.011 + 0.009)
    }
    g.gain.linearRampToValueAtTime(level, t + 0.035)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24)
    src.connect(bp).connect(g)
    g.connect(master)
    g.connect(reverb)
  }

  const hat = (t: number, level = 0.08, len = 0.035) => {
    const src = noiseSrc(t, len)
    const hp = ac.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 7500
    const g = ac.createGain()
    env(g, t, level, 0.001, len)
    src.connect(hp).connect(g).connect(master)
  }

  /** Keyboard tick for typing. */
  const tick = (t: number, level = 0.22) => {
    const src = noiseSrc(t, 0.03)
    const hp = ac.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 2800
    const g = ac.createGain()
    env(g, t, level, 0.001, 0.018)
    src.connect(hp).connect(g).connect(master)
    blip(t, 1900 + Math.random() * 300, level * 0.25, 0.02, 'sine')
  }

  /** Short pitched tone, used for UI pops, plucks and switch clicks. */
  const blip = (t: number, freq: number, level = 0.12, len = 0.09, type: OscillatorType = 'triangle', send = 0) => {
    const osc = ac.createOscillator()
    const g = ac.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, t)
    env(g, t, level, 0.002, len)
    osc.connect(g).connect(master)
    if (send) {
      const s = ac.createGain()
      s.gain.value = send
      g.connect(s).connect(reverb)
    }
    osc.start(t)
    osc.stop(t + len + 0.05)
  }

  /** Filtered-noise sweep. `up` rises in pitch (into a hit), otherwise it falls away. */
  const whoosh = (t: number, dur: number, level = 0.18, up = true) => {
    const src = noiseSrc(t, dur)
    const bp = ac.createBiquadFilter()
    bp.type = 'bandpass'
    bp.Q.value = 1.4
    bp.frequency.setValueAtTime(up ? 350 : 5000, t)
    bp.frequency.exponentialRampToValueAtTime(up ? 5000 : 300, t + dur)
    const g = ac.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(level, t + dur * (up ? 0.8 : 0.15))
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    src.connect(bp).connect(g)
    g.connect(master)
    g.connect(reverb)
  }

  /** Long build: noise swell plus a rising tone. */
  const riser = (t: number, dur: number, level = 0.16) => {
    whoosh(t, dur, level, true)
    const osc = ac.createOscillator()
    const g = ac.createGain()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(180, t)
    osc.frequency.exponentialRampToValueAtTime(880, t + dur)
    const lp = ac.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 1400
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(level * 0.25, t + dur * 0.95)
    g.gain.linearRampToValueAtTime(0.0001, t + dur)
    osc.connect(lp).connect(g).connect(master)
    osc.start(t)
    osc.stop(t + dur + 0.05)
  }

  /** Warm chord: detuned saws through a moving low-pass, slow in and out. */
  const pad = (t: number, dur: number, notes: number[], level = 0.05, cutoff: [number, number] = [500, 1200]) => {
    const lp = ac.createBiquadFilter()
    lp.type = 'lowpass'
    lp.Q.value = 0.6
    lp.frequency.setValueAtTime(cutoff[0], t)
    lp.frequency.exponentialRampToValueAtTime(cutoff[1], t + dur)
    const g = ac.createGain()
    const fade = Math.min(0.8, dur / 3)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(level, t + fade)
    g.gain.setValueAtTime(level, t + dur - fade)
    g.gain.linearRampToValueAtTime(0.0001, t + dur)
    lp.connect(g)
    g.connect(master)
    g.connect(reverb)
    for (const f of notes) {
      for (const cents of [-7, 7]) {
        const osc = ac.createOscillator()
        osc.type = 'sawtooth'
        osc.frequency.value = f
        osc.detune.value = cents
        osc.connect(lp)
        osc.start(t)
        osc.stop(t + dur + 0.05)
      }
    }
  }

  /** Big hit: long 808, a dark crash and a reverb bloom. */
  const impact = (t: number, level = 1) => {
    kick(t, A1 * 0.75, 2.4, level)
    const src = noiseSrc(t, 2)
    const lp = ac.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.setValueAtTime(6000, t)
    lp.frequency.exponentialRampToValueAtTime(500, t + 1.6)
    const g = ac.createGain()
    env(g, t, 0.22 * level, 0.003, 1.7)
    src.connect(lp).connect(g)
    g.connect(master)
    g.connect(reverb)
    clap(t, 0.3 * level)
  }

  /* ───────────── Arrangement ───────────── */

  const D = marks.drop
  const beat = (k: number) => D + k * BEAT

  /** One bar of the groove starting at beat `k` (16 sixteenths). */
  const bar = (k: number, root: number, opts: { hats?: 'none' | 'eighths' | 'busy'; until?: number } = {}) => {
    const { hats = 'eighths', until = 16 } = opts
    const bass: [number, number, number][] = [
      [0, root, 0.45],
      [3, root, 0.25],
      [6, root, 0.3],
      [10, root === A1 ? C2 : root, 0.35],
    ]
    for (const [s, f, len] of bass) if (s < until) at(beat(k) + s * STEP, (t) => kick(t, f, len))
    for (const s of [4, 12]) if (s < until) at(beat(k) + s * STEP, (t) => clap(t))
    if (hats === 'none') return
    for (let s = 0; s < until; s += hats === 'busy' && s >= 8 ? 1 : 2) {
      at(beat(k) + s * STEP, (t) => hat(t, s % 4 === 0 ? 0.07 : 0.045))
    }
  }

  // Opening: a dark pad swells under the typing, a snap on HELLO, then a riser into the drop.
  at(0.15, (t) => pad(t, D - 0.15 + 0.3, [A3, C4, E4], 0.045, [250, 1600]))
  marks.typing.forEach((time) => at(time, (t) => tick(t)))
  at(marks.snap, (t) => {
    blip(t, 1400, 0.12, 0.05, 'square')
    tick(t, 0.25)
  })
  at(Math.max(0, D - 1.2), (t) => riser(t, 1.2, 0.14))

  // Drop (beat 0): the outline starts drawing on a heavy hit.
  at(beat(0), (t) => {
    kick(t, A1, 0.9, 1)
    whoosh(t, 0.9, 0.12, false)
  })
  bar(0, A1, { hats: 'none' })
  at(beat(2.17), (t) => blip(t, E5, 0.08, 0.12, 'sine', 0.4)) // outline fills
  at(beat(2.8), (t) => whoosh(t, 0.55, 0.16)) // name flies in…
  bar(4, F1, { hats: 'eighths' }) // …and lands on beat 4
  at(beat(5.8), (t) => whoosh(t, 0.35, 0.1))
  at(beat(6.83), (t) => blip(t, A5, 0.06, 0.06))
  at(beat(7), (t) => blip(t, E5, 0.06, 0.06))

  // Dark-mode break: the groove drops out, the switch clicks on beat 10.
  at(beat(8), (t) => pad(t, 4.4 * BEAT, [A3 / 2, E4 / 2, C4, G4], 0.05, [400, 900]))
  at(beat(8), (t) => whoosh(t, 0.5, 0.1, false))
  at(beat(10) - 0.07, (t) => blip(t, 1800, 0.1, 0.03, 'square'))
  at(beat(10), (t) => {
    blip(t, 1200, 0.12, 0.04, 'square')
    kick(t, G1, 0.7, 0.85)
  })
  at(beat(11.5), (t) => riser(t, BEAT * 0.5, 0.08))

  // Back in: "Building…" words climb a little melody, one per beat.
  bar(12, A1)
  ;[A4, C5, E5, A5].forEach((f, i) => at(beat(12 + i), (t) => blip(t, f, 0.07, 0.18, 'triangle', 0.35)))
  at(beat(PROCESS_BEAT - 0.4), (t) => whoosh(t, 0.45, 0.16)) // process row slides in
  bar(PROCESS_BEAT, F1)
  bar(PROCESS_BEAT + 4, A1, { hats: 'busy', until: 4 }) // stops after one beat → space before the finale
  ;[A5, C5 * 2, D5 * 2, E5 * 2, G5 * 2].forEach((f, i) => at(beat(PROCESS_BEAT + i), (t) => blip(t, f, 0.06, 0.14, 'sine', 0.35)))

  // Silence, a riser, and the finale lands on its beat.
  at(beat(FINALE_BEAT - 1), (t) => riser(t, BEAT, 0.16))
  at(beat(FINALE_BEAT), (t) => {
    impact(t)
    pad(t, 3.2, [A3, E4, B4, C5], 0.04, [1800, 400])
  })

  let stopped = false
  const stop = () => {
    if (stopped) return
    stopped = true
    const now = ac.currentTime
    master.gain.cancelScheduledValues(now)
    master.gain.setValueAtTime(master.gain.value, now)
    master.gain.linearRampToValueAtTime(0, now + 0.15)
    // Disconnecting the bus silences everything still scheduled on it.
    setTimeout(() => comp.disconnect(), 250)
  }
  return { time: () => ac.currentTime - t0, stop }
}

/* ───────────── Buffers ───────────── */

function whiteNoise(ac: AudioContext) {
  const buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return buf
}

/** Synthetic room: decaying stereo noise. */
function impulse(ac: AudioContext, seconds: number) {
  const len = Math.floor(ac.sampleRate * seconds)
  const buf = ac.createBuffer(2, len, ac.sampleRate)
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3
  }
  return buf
}

function saturation(amount: number) {
  const n = 1024
  const curve = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1
    curve[i] = Math.tanh(amount * x) / Math.tanh(amount)
  }
  return curve
}
