'use client'

/**
 * Tiny UI click sounds, synthesized with the Web Audio API (no audio files to download).
 * The on/off preference is stored per visitor and shared with the nav toggle.
 */

const STORAGE_KEY = 'btc-sound'
const listeners = new Set<() => void>()
let ctx: AudioContext | null = null

export function isSoundOn(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off'
  } catch {
    return true
  }
}

export function setSoundOn(on: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off')
  } catch {
    /* storage unavailable — preference won't persist */
  }
  listeners.forEach((l) => l())
}

export function subscribeSound(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** One pitch-dropping oscillator voice with a fast attack and exponential decay. */
function voice(ac: AudioContext, type: OscillatorType, from: number, to: number, sweep: number, peak: number, decay: number) {
  const now = ac.currentTime
  const osc = ac.createOscillator()
  const gain = ac.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(from, now)
  osc.frequency.exponentialRampToValueAtTime(to, now + sweep)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(peak, now + 0.002)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.002 + decay)
  osc.connect(gain).connect(ac.destination)
  osc.start(now)
  osc.stop(now + decay + 0.03)
}

/**
 * "Bass pulse": a low sine thump (110 → 45 Hz) with a short triangle punch on top.
 * The full level is for links and buttons; clicks elsewhere get a quieter version.
 */
export function playClick(strong = true) {
  if (!isSoundOn()) return
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    const level = strong ? 1 : 0.4
    voice(ctx, 'sine', 110, 45, 0.12, 0.6 * level, 0.16)
    voice(ctx, 'triangle', 220, 90, 0.06, 0.12 * level, 0.06)
  } catch {
    /* Web Audio unavailable — stay silent */
  }
}

/** The shared AudioContext (created on first use). */
export function getAudioContext(): AudioContext {
  ctx ??= new AudioContext()
  return ctx
}

/**
 * Browsers only allow sound after the visitor has interacted with the page. True when audio can start
 * right now without a click, so the intro never queues up sounds it isn't allowed to play.
 */
export function canAutoplayAudio(): boolean {
  if (!isSoundOn()) return false
  const activated = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive
  return Boolean(activated) || ctx?.state === 'running'
}

/** Call from a click/tap/key handler: creates/resumes the AudioContext inside the user gesture. */
export function unlockAudio() {
  try {
    const ac = getAudioContext()
    if (ac.state === 'suspended') void ac.resume()
  } catch {
    /* Web Audio unavailable */
  }
}

/**
 * Some browsers let a page play sound before any click (e.g. Chrome once you've often played sound on the
 * site). Resolves true when audio is running without a gesture; never waits more than ~300ms.
 */
export async function probeAutoplay(): Promise<boolean> {
  if (!isSoundOn()) return false
  try {
    const policy = (navigator as Navigator & { getAutoplayPolicy?: (type: 'audiocontext') => string }).getAutoplayPolicy?.('audiocontext')
    if (policy === 'disallowed') return false
    const ac = getAudioContext()
    if (ac.state !== 'running') await Promise.race([ac.resume(), new Promise((r) => setTimeout(r, 300))])
    return ac.state === 'running'
  } catch {
    return false
  }
}
