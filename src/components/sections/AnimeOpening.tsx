'use client'

import { FastForward, RotateCcw } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { KANJI_NUM } from '@/components/ui/Anime'
import { OpeningGate } from '@/components/ui/OpeningGate'
import { ANIME_AUTOSTART_KEY, profile } from '@/data/profile'
import { projects } from '@/data/projects'
import { OP_BEAT, OP_FINALE, type OpeningScore, playOpeningScore } from '@/lib/animeScore'
import { MOTION_OK, MOTION_REDUCED, gsap, useGSAP } from '@/lib/animations'
import { getAudioContext, isSoundOn, subscribeSound, unlockAudio } from '@/lib/sound'

/* An original anime-style "opening" (~20s): cold open, hero reveal, name slam, abilities,
   a word storm, missions cleared and a final title card. Scenes are cut on the soundtrack's
   150 BPM grid (one beat = 0.4s), and the reel follows the audio clock while music plays. */

const [FIRST = 'RINSHAD'] = profile.name.toUpperCase().split(/\s+/)
const KATAKANA = 'リンシャド'
const RED = '#FF2D3D'
const beat = (n: number) => n * OP_BEAT

const SUBS = {
  open: 'In a world running on fragile systems…',
  hero: '…one developer chose to build them stronger.',
  powers: 'Abilities unlocked.',
  missions: 'Missions cleared.',
  end: 'And the story is only beginning.',
}

const ABILITIES = [
  { kanji: '核', title: 'Spring Boot', caption: 'Backend core' },
  { kanji: '構', title: 'Microservices', caption: 'System architecture' },
  { kanji: '映', title: 'React', caption: 'Interfaces' },
]

const STORM = ['JAVA', 'SPRING BOOT', 'KAFKA', 'DOCKER', 'JWT', 'REACT', 'MYSQL', 'AWS']
const MISSIONS = projects.slice(0, 3)

type Phase = 'idle' | 'playing' | 'ended'

/** The red-duotone portrait cut-out with its sun disc. */
function Portrait({ className = '', anim }: { className?: string; anim: string }) {
  return (
    <div data-ai={anim} className={`anime-portrait absolute aspect-[1122/1076] ${className}`}>
      <div className="absolute left-1/2 top-[28%] aspect-square w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F4EBDD] shadow-[0_0_80px_20px_rgb(255_45_61/0.55)]" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/intro/rinshad.webp" alt="" className="relative h-full w-full" />
      <span className="anime-portrait__tint" />
    </div>
  )
}

export function AnimeOpening() {
  const root = useRef<HTMLElement>(null)
  const reel = useRef<gsap.core.Timeline | null>(null)
  const score = useRef<OpeningScore | null>(null)
  const timecode = useRef<HTMLSpanElement>(null)
  const [phase, setPhase] = useState<Phase>('idle')
  /** The start screen: shown until play, then it bursts away while the episode starts underneath. */
  const [gate, setGate] = useState<'shown' | 'leaving' | 'gone'>('shown')

  useGSAP(
    () => {
      const q = (s: string) => `[data-ai="${s}"]`
      const mm = gsap.matchMedia()

      mm.add(MOTION_REDUCED, () => {
        gsap.set([q('finale'), q('finale-item'), q('finale-portrait')], { autoAlpha: 1 })
        setPhase('ended')
        setGate('gone')
      })

      mm.add(MOTION_OK, () => {
        const tl = gsap.timeline({
          paused: true,
          defaults: { ease: 'expo.out' },
          onUpdate: () => {
            if (timecode.current) timecode.current.textContent = `00:${String(Math.floor(tl.time())).padStart(2, '0')}`
          },
          onComplete: () => setPhase('ended'),
        })

        /* ── Effects ── */
        const shake = (b: number, amp = 14) =>
          tl.to(
            q('shake'),
            {
              keyframes: [
                { x: amp, y: -amp * 0.6 },
                { x: -amp * 0.8, y: amp * 0.5 },
                { x: amp * 0.5, y: -amp * 0.3 },
                { x: -amp * 0.2, y: amp * 0.1 },
                { x: 0, y: 0 },
              ],
              duration: 0.32,
              ease: 'none',
            },
            beat(b),
          )
        const flash = (b: number, peak = 1) => tl.fromTo(q('flash'), { opacity: peak }, { opacity: 0, duration: 0.4, ease: 'power2.out' }, beat(b))
        /** One-frame colour-inverted "impact frame". */
        const invert = (b: number) => tl.set(q('shake'), { filter: 'invert(1)' }, beat(b)).set(q('shake'), { filter: 'none' }, beat(b) + 0.07)
        const sub = (key: keyof typeof SUBS | null, b: number) => {
          tl.to(q('sub'), { opacity: 0, duration: 0.12 }, beat(b) - 0.12)
          if (key) tl.call(() => setSub(key), [], beat(b)).fromTo(q('sub'), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.3 }, beat(b))
        }
        const setSub = (key: keyof typeof SUBS) => {
          const el = root.current?.querySelector(q('sub'))
          if (el) el.textContent = SUBS[key]
        }
        const show = (sel: string, b: number, dur = 0.25) => tl.fromTo(q(sel), { autoAlpha: 0 }, { autoAlpha: 1, duration: dur }, beat(b))
        const hide = (sel: string, b: number, dur = 0.25) => tl.to(q(sel), { autoAlpha: 0, duration: dur }, beat(b))

        /* ── Letterbox ── */
        tl.fromTo([q('bar-top'), q('bar-bot')], { scaleY: 0 }, { scaleY: 1, duration: 0.5, ease: 'power3.out' }, 0)
        show('hud', 0.2, 0.4)

        /* ── 0–4: Cold open. A red slash cuts the dark, 始 ("beginning") burns in. ── */
        show('s-open', 0, 0.01)
        tl.fromTo(q('slash'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.22, ease: 'power4.in' }, beat(0.5) - 0.18)
        tl.fromTo(q('slash-glow'), { opacity: 0 }, { opacity: 1, duration: 0.1 }, beat(0.5)).to(q('slash-glow'), { opacity: 0.35, duration: 1 }, beat(0.5) + 0.1)
        flash(1, 0.6)
        shake(1, 10)
        tl.fromTo(q('kanji-start'), { scale: 1.5, opacity: 0, filter: 'blur(16px)' }, { scale: 1, opacity: 1, filter: 'blur(0px)', duration: 0.9 }, beat(1))
        tl.to(q('kanji-start'), { scale: 1.08, duration: beat(2.5), ease: 'none' }, beat(1) + 0.9)
        sub('open', 1.5)
        tl.to([q('kanji-start'), q('slash'), q('slash-glow')], { opacity: 0, scale: 1.3, duration: 0.3, ease: 'power2.in' }, beat(3.6))
        hide('s-open', 4, 0.01)

        /* ── 4–8: Hero reveal. Speed lines burst, the portrait pushes in, 開発者 slides down. ── */
        show('s-hero', 4, 0.01)
        tl.fromTo(q('speed'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, beat(4))
        tl.fromTo(q('hero-portrait'), { scale: 1.7, yPercent: 12, opacity: 0 }, { scale: 1, yPercent: 0, opacity: 1, duration: 1.1 }, beat(4))
        tl.to(q('hero-portrait'), { scale: 1.07, duration: beat(3) - 1.1, ease: 'none' }, beat(4) + 1.1)
        tl.fromTo(q('hero-kanji'), { yPercent: -60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8 }, beat(5))
        tl.fromTo(q('hero-ring'), { rotate: -90, scale: 0.6, opacity: 0 }, { rotate: 0, scale: 1, opacity: 1, duration: 1.2 }, beat(4.5))
        sub('hero', 5)
        sub(null, 7.6)
        tl.to(q('hero-portrait'), { scale: 1.6, opacity: 0, filter: 'blur(8px)', duration: 0.35, ease: 'power3.in' }, beat(8) - 0.3)
        hide('s-hero', 8, 0.01)

        /* ── 8–14: Name slam on red. One letter every half beat. ── */
        invert(8)
        flash(8)
        shake(8, 20)
        tl.to(q('bg'), { backgroundColor: RED, duration: 0.05 }, beat(8))
        tl.to(q('speed'), { opacity: 0.5, duration: 0.2 }, beat(8))
        show('s-name', 8, 0.01)
        gsap.utils.toArray<HTMLElement>(q('name-char'), root.current).forEach((el, i) => {
          const b = 8 + i * 0.5
          tl.fromTo(el, { scale: 3.2, opacity: 0, rotate: gsap.utils.random(-14, 14) }, { scale: 1, opacity: 1, rotate: 0, duration: 0.28, ease: 'power4.out' }, beat(b))
          if (i > 0) shake(b, 6)
        })
        tl.fromTo(q('name-kana'), { x: -60, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5 }, beat(11.5))
        tl.fromTo(q('name-role'), { scaleX: 0 }, { scaleX: 1, duration: 0.45, ease: 'power4.out' }, beat(12))
        tl.fromTo(q('name-role-text'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, beat(12) + 0.2)
        tl.to(q('name-block'), { scale: 1.04, duration: beat(2), ease: 'none' }, beat(12))
        tl.to(q('s-name'), { autoAlpha: 0, scale: 1.4, duration: 0.3, ease: 'power3.in' }, beat(14) - 0.28)
        tl.to(q('bg'), { backgroundColor: '#0B0B0F', duration: 0.05 }, beat(14))

        /* ── 14–24: Abilities. Three slanted panels slam in, then LIMIT BREAK charges. ── */
        show('s-powers', 14, 0.01)
        sub('powers', 14.5)
        gsap.utils.toArray<HTMLElement>(q('power'), root.current).forEach((el, i) => {
          const b = 14 + i * 2
          tl.fromTo(el, { yPercent: i % 2 ? 110 : -110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: 'power4.out' }, beat(b))
          tl.fromTo(el.querySelector('[data-ai="power-kanji"]'), { scale: 2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6 }, beat(b) + 0.15)
          shake(b + 0.4, 8)
        })
        sub(null, 19.6)
        tl.to(q('power'), { opacity: 0.25, duration: 0.3 }, beat(20))
        show('limit', 20, 0.2)
        tl.fromTo(q('limit-fill'), { scaleX: 0 }, { scaleX: 1, duration: beat(3), ease: 'power2.in' }, beat(20))
        tl.fromTo(q('limit-text'), { letterSpacing: '0.04em' }, { letterSpacing: '0.22em', duration: beat(3), ease: 'power2.in' }, beat(20))
        tl.to(q('shake'), { x: 3, y: -2, duration: 0.05, repeat: 23, yoyo: true, ease: 'none' }, beat(22))
        tl.set(q('shake'), { x: 0, y: 0 }, beat(24) - 0.02)
        hide('s-powers', 24, 0.01)

        /* ── 24–32: Word storm. One technique per beat, background flipping red / black. ── */
        show('s-storm', 24, 0.01)
        invert(24)
        flash(24)
        gsap.utils.toArray<HTMLElement>(q('storm-word'), root.current).forEach((el, i) => {
          const b = 24 + i
          tl.to(q('bg'), { backgroundColor: i % 2 ? '#0B0B0F' : RED, duration: 0.02 }, beat(b))
          // Hard cut: each word is on screen for exactly one beat.
          tl.set(el, { autoAlpha: 1 }, beat(b))
          tl.fromTo(
            el,
            { scale: 1.45, rotate: i % 2 ? 4 : -4 },
            { scale: 1, rotate: i % 2 ? -2 : 2, duration: 0.3, ease: 'power4.out', immediateRender: false },
            beat(b),
          )
          tl.set(el, { autoAlpha: 0 }, beat(b + 1) - 0.01)
          shake(b, 9)
        })
        tl.to(q('bg'), { backgroundColor: '#0B0B0F', duration: 0.02 }, beat(32))
        hide('s-storm', 32, 0.01)

        /* ── 32–40: Missions. Manga panels slash in, each stamped CLEARED. ── */
        show('s-missions', 32, 0.01)
        sub('missions', 32.5)
        gsap.utils.toArray<HTMLElement>(q('mission'), root.current).forEach((el, i) => {
          const b = 32 + i * 2
          tl.fromTo(el, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.35, ease: 'power4.out' }, beat(b))
          tl.fromTo(
            el.querySelector('[data-ai="stamp"]'),
            { scale: 2.6, opacity: 0, rotate: -30 },
            { scale: 1, opacity: 1, rotate: -12, duration: 0.25, ease: 'power4.in' },
            beat(b + 1) - 0.22,
          )
          shake(b + 1, 10)
        })
        sub(null, 39.6)
        tl.to(q('s-missions'), { autoAlpha: 0, scale: 0.92, duration: 0.3, ease: 'power3.in' }, beat(40) - 0.3)

        /* ── 40–44: Breakdown. A ring charges around "Beyond the code." ── */
        show('s-charge', 40, 0.2)
        tl.to(q('speed'), { opacity: 1, duration: 0.3 }, beat(40))
        tl.fromTo(q('ring'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: beat(3.6), ease: 'power1.in' }, beat(40))
        tl.fromTo(q('charge-char'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.07 }, beat(40.5))
        sub('end', 41)
        tl.to(q('s-charge'), { scale: 1.15, duration: beat(3.6), ease: 'power2.in' }, beat(40))
        sub(null, 43.8)
        hide('s-charge', OP_FINALE, 0.05)

        /* ── 44: Final impact → title card ── */
        invert(OP_FINALE)
        flash(OP_FINALE)
        shake(OP_FINALE, 24)
        tl.set(q('finale'), { autoAlpha: 1 }, beat(OP_FINALE))
        tl.fromTo(q('finale-portrait'), { autoAlpha: 0, scale: 1.3, xPercent: 10 }, { autoAlpha: 1, scale: 1, xPercent: 0, duration: 1.2 }, beat(OP_FINALE))
        tl.fromTo(
          q('finale-char'),
          { opacity: 0, x: -80, skewX: -20 },
          { opacity: 1, x: 0, skewX: 0, duration: 0.6, stagger: 0.05, ease: 'power4.out' },
          beat(OP_FINALE) + 0.05,
        )
        tl.fromTo(q('finale-item'), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.1 }, beat(OP_FINALE) + 0.5)
        tl.to([q('bar-top'), q('bar-bot')], { scaleY: 0, duration: 0.6, ease: 'power3.inOut' }, beat(OP_FINALE + 2))
        tl.to(q('hud'), { autoAlpha: 0, duration: 0.4 }, beat(OP_FINALE + 2))

        reel.current = tl

        // While the music plays, the audio clock leads; if frames stall, the reel jumps back in step.
        const follow = () => {
          if (!score.current || tl.paused()) return
          const want = score.current.time()
          if (want < tl.duration() && Math.abs(tl.time() - want) > 0.06) tl.time(want)
        }
        gsap.ticker.add(follow)

        return () => {
          gsap.ticker.remove(follow)
          score.current?.stop()
          score.current = null
          reel.current = null
        }
      })
    },
    { scope: root },
  )

  /** Start the music where the reel is (if sound is on). Must run inside a click for browsers to allow audio. */
  const startScore = () => {
    score.current?.stop()
    score.current = null
    if (!isSoundOn()) return
    unlockAudio()
    const ac = getAudioContext()
    const go = () => {
      if (reel.current && !score.current) score.current = playOpeningScore(reel.current.time())
    }
    if (ac.state === 'running') go()
    else void ac.resume().then(go)
  }

  const play = () => {
    const tl = reel.current
    if (!tl) return
    setPhase('playing')
    if (gate === 'shown') {
      setGate('leaving')
      window.setTimeout(() => setGate('gone'), 500)
    }
    tl.restart()
    startScore()
  }

  const skip = () => {
    score.current?.stop()
    score.current = null
    reel.current?.progress(1)
    setPhase('ended')
  }

  // Arriving from the Home chooser: skip the start screen and play straight away (that click already allowed sound).
  // The flag is read once into a ref, so a remount (React Strict Mode in dev) still auto-starts the new reel.
  const autostart = useRef<boolean | null>(null)
  useLayoutEffect(() => {
    if (autostart.current === null) {
      try {
        autostart.current = sessionStorage.getItem(ANIME_AUTOSTART_KEY) === '1'
        sessionStorage.removeItem(ANIME_AUTOSTART_KEY)
      } catch {
        autostart.current = false
      }
    }
    if (!autostart.current || !reel.current) return // no flag, or reduced motion (title card already showing)
    play()
    setGate('gone')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // The nav's sound toggle: mute stops the music; unmute brings it back in where the reel is.
  useEffect(
    () =>
      subscribeSound(() => {
        const tl = reel.current
        if (!tl) return
        if (isSoundOn()) {
          if (tl.isActive()) startScore()
        } else {
          score.current?.stop()
          score.current = null
        }
      }),
    [],
  )

  return (
    <section ref={root} id="opening" aria-label={`${profile.name} — anime opening`} className="anime-scope relative isolate h-[100svh] overflow-clip">
      {/* ── Stage (everything that shakes / inverts) ── */}
      <div data-ai="shake" className="absolute inset-0 overflow-clip">
        <div data-ai="bg" aria-hidden="true" className="absolute inset-0 bg-[#0B0B0F]" />
        <div
          data-ai="speed"
          aria-hidden="true"
          className="anime-speedlines anime-speedlines--panel ai-speed absolute inset-0 opacity-0"
          style={{ '--sl-x': '50%', '--sl-y': '50%' } as CSSProperties}
        />
        <div aria-hidden="true" className="anime-halftone absolute inset-0 opacity-60" />

        {/* 0–4 Cold open */}
        <div data-ai="s-open" aria-hidden="true" className="invisible absolute inset-0 grid place-items-center">
          <svg viewBox="0 0 1440 900" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            <path data-ai="slash-glow" d="M-40 760 L1480 140" stroke={RED} strokeWidth="60" opacity="0" className="blur-2xl" />
            <path data-ai="slash" d="M-40 760 L1480 140" stroke={RED} strokeWidth="10" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
          </svg>
          <p
            data-ai="kanji-start"
            className="relative font-display text-[min(46vh,60vw)] font-bold leading-none text-transparent opacity-0 [-webkit-text-stroke:3px_#FF2D3D] [text-shadow:0_0_60px_rgb(255_45_61/0.5)]"
          >
            始
          </p>
        </div>

        {/* 4–8 Hero reveal */}
        <div data-ai="s-hero" aria-hidden="true" className="invisible absolute inset-0">
          <svg data-ai="hero-ring" viewBox="0 0 100 100" className="absolute left-1/2 top-1/2 h-[min(92svh,120vw)] w-[min(92svh,120vw)] -translate-x-1/2 -translate-y-1/2 opacity-0">
            <circle cx="50" cy="50" r="48" fill="none" stroke="#F4EBDD" strokeOpacity="0.55" strokeWidth="0.6" strokeDasharray="60 15.4" />
            <circle cx="50" cy="50" r="44" fill="none" stroke={RED} strokeOpacity="0.6" strokeWidth="0.3" strokeDasharray="4 3" />
          </svg>
          <Portrait anim="hero-portrait" className="bottom-0 left-1/2 h-[86svh] max-w-[150vw] -translate-x-1/2 opacity-0" />
          <p
            data-ai="hero-kanji"
            className="absolute right-[6vw] top-[16svh] font-display text-[clamp(3rem,9vh,6rem)] font-bold leading-[1.05] text-white opacity-0 [text-shadow:0_0_24px_#FF2D3D] [writing-mode:vertical-rl]"
          >
            開発者
          </p>
        </div>

        {/* 8–14 Name slam */}
        <div data-ai="s-name" aria-hidden="true" className="invisible absolute inset-0 grid place-items-center">
          <div data-ai="name-block" className="text-center">
            <p data-ai="name-kana" className="font-display text-[clamp(1.4rem,4vw,3rem)] font-bold tracking-[0.4em] text-black opacity-0">
              {KATAKANA}
            </p>
            <p className="font-display text-[clamp(4.5rem,19vw,17rem)] font-bold leading-[0.85] tracking-[-0.04em] text-white [text-shadow:8px_8px_0_#000]">
              {FIRST.split('').map((c, i) => (
                <span key={i} data-ai="name-char" className="inline-block opacity-0">
                  {c}
                </span>
              ))}
            </p>
            <div data-ai="name-role" className="mx-auto mt-6 w-fit origin-left bg-black px-5 py-2.5">
              <p data-ai="name-role-text" className="font-mono text-[clamp(0.7rem,1.6vw,1.1rem)] font-bold uppercase tracking-[0.35em] text-white opacity-0">
                {profile.role}
              </p>
            </div>
          </div>
        </div>

        {/* 14–24 Abilities */}
        <div data-ai="s-powers" aria-hidden="true" className="invisible absolute inset-0 grid place-items-center">
          <div className="flex h-[66svh] w-[min(94vw,76rem)] flex-col gap-3 md:flex-row">
            {ABILITIES.map((a, i) => (
              <div
                key={a.title}
                data-ai="power"
                className="ai-power relative flex flex-1 flex-col justify-end overflow-hidden border-2 border-white/80 bg-black p-5 opacity-0 sm:p-7"
              >
                <div className="anime-speedlines anime-speedlines--panel absolute inset-0" style={{ '--sl-x': '50%', '--sl-y': '30%' } as CSSProperties} />
                <span
                  data-ai="power-kanji"
                  className="absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2 font-display text-[clamp(5rem,16vh,12rem)] font-bold leading-none text-transparent [-webkit-text-stroke:2px_#FF2D3D] [text-shadow:0_0_40px_rgb(255_45_61/0.5)]"
                >
                  {a.kanji}
                </span>
                <p className="relative font-mono text-[10px] uppercase tracking-[0.3em] text-[#FF2D3D]">
                  Ability {String(i + 1).padStart(2, '0')} · {a.caption}
                </p>
                <p className="relative mt-1 font-display text-[clamp(1.5rem,3.2vw,2.75rem)] font-bold uppercase leading-none text-white [text-shadow:3px_3px_0_#FF2D3D]">
                  {a.title}
                </p>
              </div>
            ))}
          </div>
          <div data-ai="limit" className="invisible absolute left-1/2 top-1/2 w-[min(86vw,44rem)] -translate-x-1/2 -translate-y-1/2 text-center">
            <p data-ai="limit-text" className="whitespace-nowrap font-display text-[clamp(1.8rem,6vw,5rem)] font-bold uppercase leading-none text-white [text-shadow:5px_5px_0_#FF2D3D]">
              Limit break
            </p>
            <div className="mt-5 h-4 border-2 border-white bg-black p-0.5">
              <div data-ai="limit-fill" className="h-full origin-left bg-[#FF2D3D] shadow-[0_0_24px_#FF2D3D]" />
            </div>
          </div>
        </div>

        {/* 24–32 Word storm */}
        <div data-ai="s-storm" aria-hidden="true" className="invisible absolute inset-0 grid place-items-center">
          {STORM.map((w, i) => (
            <p
              key={w}
              data-ai="storm-word"
              className={`invisible absolute whitespace-nowrap font-display text-[clamp(3rem,15vw,14rem)] font-bold uppercase leading-none tracking-[-0.04em] ${
                i % 2 ? 'text-[#FF2D3D] [text-shadow:6px_6px_0_#fff]' : 'text-black [text-shadow:6px_6px_0_#fff]'
              }`}
            >
              {w}
            </p>
          ))}
        </div>

        {/* 32–40 Missions */}
        <div data-ai="s-missions" aria-hidden="true" className="invisible absolute inset-0 grid place-items-center">
          <div className="grid h-[68svh] w-[min(94vw,72rem)] grid-cols-1 grid-rows-3 gap-3 md:grid-cols-2 md:grid-rows-2">
            {MISSIONS.map((m, i) => (
              <div
                key={m.slug}
                data-ai="mission"
                className={`relative flex flex-col justify-end overflow-hidden border-2 border-white/80 bg-gradient-to-br from-[#FF2D3D]/25 via-black to-black p-5 sm:p-7 ${i === 0 ? 'md:row-span-2' : ''}`}
              >
                <span className="absolute right-4 top-2 font-display text-[clamp(3rem,9vh,7rem)] font-bold leading-none text-transparent [-webkit-text-stroke:1.5px_rgb(255_255_255/0.5)]">
                  {KANJI_NUM[i]}
                </span>
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#FF2D3D]">
                  Mission {String(i + 1).padStart(2, '0')} · {m.category}
                </p>
                <p className="mt-1 font-display text-[clamp(1.25rem,2.6vw,2.4rem)] font-bold uppercase leading-[0.95] text-white">{m.title}</p>
                <span
                  data-ai="stamp"
                  className="absolute right-6 top-1/2 -translate-y-1/2 border-4 border-[#FF2D3D] px-3 py-1 font-display text-[clamp(1.2rem,2.6vw,2.2rem)] font-bold uppercase tracking-[0.1em] text-[#FF2D3D] opacity-0 [box-shadow:0_0_0_2px_#000]"
                >
                  Cleared
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 40–44 Charge */}
        <div data-ai="s-charge" aria-hidden="true" className="invisible absolute inset-0 grid place-items-center">
          <svg viewBox="0 0 100 100" className="absolute h-[min(70svh,90vw)] w-[min(70svh,90vw)] -rotate-90">
            <circle cx="50" cy="50" r="46" fill="none" stroke="rgb(255 255 255 / 0.12)" strokeWidth="1.2" />
            <circle
              data-ai="ring"
              cx="50"
              cy="50"
              r="46"
              fill="none"
              stroke={RED}
              strokeWidth="1.6"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset="1"
              style={{ filter: 'drop-shadow(0 0 6px #FF2D3D)' }}
            />
          </svg>
          <p className="relative px-6 text-center font-display text-[clamp(2.2rem,7vw,6rem)] font-bold uppercase leading-[0.95] tracking-[-0.03em] text-white">
            {profile.brand.split('').map((c, i) => (
              <span key={i} data-ai="charge-char" className="inline-block opacity-0">
                {c === ' ' ? ' ' : c}
              </span>
            ))}
          </p>
        </div>

        {/* 44+ Finale / title card */}
        <div data-ai="finale" className="invisible absolute inset-0">
          <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_60%,rgb(255_45_61/0.35),transparent_60%)]" />
          <Portrait anim="finale-portrait" className="bottom-0 right-[-18vw] h-[78svh] opacity-0 sm:right-[-6vw] lg:right-[4vw]" />
          {/* Keeps the title readable where it overlaps the portrait (mostly on phones). */}
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-[#0B0B0F]/90 via-[#0B0B0F]/55 to-transparent lg:from-[#0B0B0F]/60 lg:via-transparent" />
          <div className="container-x relative flex h-full flex-col justify-center pt-[var(--nav-h)]">
            <p data-ai="finale-item" className="invisible font-mono text-xs uppercase tracking-[0.3em] text-[#FF2D3D]">
              第一話 Episode 01 — {profile.brand}
            </p>
            <h1 className="mt-4 font-display text-[clamp(4rem,15vw,12rem)] font-bold uppercase leading-[0.82] tracking-[-0.05em] text-white [text-shadow:6px_6px_0_#FF2D3D]">
              {FIRST.split('').map((c, i) => (
                <span key={i} data-ai="finale-char" className="inline-block">
                  {c}
                </span>
              ))}
            </h1>
            <p data-ai="finale-item" className="invisible mt-4 font-display text-xl font-bold tracking-[0.4em] text-[#FF2D3D] sm:text-2xl">
              {KATAKANA}
            </p>
            <p data-ai="finale-item" className="invisible mt-6 w-fit bg-black px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.3em] text-white sm:text-sm">
              {profile.role}
            </p>
            <div data-ai="finale-item" className="invisible mt-10 flex flex-wrap gap-3">
              <Link
                href="/work"
                className="inline-flex min-h-12 items-center gap-2 bg-[#FF2D3D] px-6 font-mono text-xs font-bold uppercase tracking-[0.2em] text-white shadow-[4px_4px_0_#000] [clip-path:polygon(10px_0,100%_0,calc(100%-10px)_100%,0_100%)]"
              >
                Enter the story →
              </Link>
              <button
                type="button"
                onClick={play}
                className="inline-flex min-h-12 items-center gap-2 border border-white/25 bg-black/70 px-5 font-mono text-xs uppercase tracking-[0.2em] text-white transition-colors hover:border-[#FF2D3D]"
              >
                <RotateCcw size={14} /> Replay
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Impact flash */}
      <div data-ai="flash" aria-hidden="true" className="pointer-events-none absolute inset-0 bg-white opacity-0" />

      {/* Letterbox + HUD */}
      <div data-ai="bar-top" aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[9svh] origin-top scale-y-0 bg-black" />
      <div data-ai="bar-bot" aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[13svh] origin-bottom scale-y-0 bg-black" />
      <p
        data-ai="sub"
        aria-live="polite"
        className="ai-sub pointer-events-none absolute inset-x-4 bottom-[15svh] text-center font-sans text-[clamp(1rem,2.4vw,1.6rem)] font-semibold italic text-white opacity-0"
      />
      <div data-ai="hud" aria-hidden="true" className="invisible pointer-events-none absolute bottom-[4svh] left-[var(--gutter)] flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.3em] text-white/60">
        <span className="anime-onair h-2 w-2 rounded-full bg-[#FF2D3D]" />
        第零話 · Opening
        <span ref={timecode} className="text-white">
          00:00
        </span>
      </div>

      {phase === 'playing' && (
        <button
          type="button"
          onClick={skip}
          className="absolute bottom-[3.5svh] right-[var(--gutter)] z-20 inline-flex min-h-10 items-center gap-2 border border-white/25 bg-black/60 px-4 font-mono text-[11px] uppercase tracking-[0.2em] text-white/80 transition-colors hover:border-[#FF2D3D] hover:text-white"
        >
          Skip <FastForward size={13} />
        </button>
      )}

      {/* ── Start screen: a click / tap / key starts the episode (and lets the browser play sound) ── */}
      {gate !== 'gone' && <OpeningGate onPlay={play} leaving={gate === 'leaving'} />}
    </section>
  )
}
