'use client'

import { ArrowRight, Download, FastForward, RotateCcw, Volume2 } from 'lucide-react'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { MagneticButton } from '@/components/ui/MagneticButton'
import { WORK_PATH, profile } from '@/data/profile'
import { SILHOUETTE_PATH, SILHOUETTE_POINTS, SILHOUETTE_VIEWBOX } from '@/data/silhouettePath'
import { MOTION_OK, MOTION_REDUCED, gsap, useGSAP } from '@/lib/animations'
import { FINALE_BEAT, PROCESS_BEAT, type IntroScore, type ScoreMarks, playIntroScore } from '@/lib/introScore'
import { canAutoplayAudio, getAudioContext, isSoundOn, probeAutoplay, subscribeSound, unlockAudio } from '@/lib/sound'
import { useAppSelector } from '@/store/hooks'

/* ─────────────────────────── Content ─────────────────────────── */

/** Pixel offset relative to an element's own height. */
const byHeight = (factor: number) => (_: number, el: Element) => (el as HTMLElement).offsetHeight * factor

const NAME_WORDS = profile.name.toUpperCase().split(/\s+/)
const FIRST_NAME = profile.name.split(/\s+/)[0] ?? profile.name
const BUILDING = ['REST APIs', 'Microservices', 'Secure Auth', 'React UIs']
const STEPS = ['Plan', 'Design', 'Code', 'Test', 'Ship']

/* Stage palette — light editorial frame like a design tool canvas. */
const LIGHT_BG = '#ECECEF'
const DARK_BG = '#0B0B0F'

/* Story timing: scenes sit on the soundtrack's 120 BPM grid. Story time runs 1.2× (see timeScale), so one
   beat = 0.6 story units = 0.5s. Beat 0 is the drop, when the outline starts drawing. */
const TIME_SCALE = 1.2
const DROP = 0.2
const beat = (k: number) => DROP + k * 0.6

/** Letters of a word list as individually animatable spans. */
function Chars({ words, cls, attr }: { words: string[]; cls?: string; attr: string }) {
  let k = 0
  return (
    <>
      {words.map((word, w) => (
        <span key={w} className="inline-block whitespace-nowrap">
          {word.split('').map((ch) => (
            <span key={k++} data-story={attr} className={`inline-block ${cls ?? ''}`}>
              {ch}
            </span>
          ))}
          {w < words.length - 1 && ' '}
        </span>
      ))}
    </>
  )
}

/** Small design-tool style annotation chip. */
function Chip({ children, className = '', attr }: { children: React.ReactNode; className?: string; attr?: string }) {
  return (
    <span
      data-story={attr}
      className={`inline-flex items-center gap-1 rounded-[4px] bg-[var(--accent)] px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none text-white ${className}`}
    >
      {children}
    </span>
  )
}

const noopSubscribe = () => () => {}

/* ─────────────────────────── Component ─────────────────────────── */

export function IntroStory() {
  const root = useRef<HTMLElement>(null)
  const timecode = useRef<HTMLSpanElement>(null)
  const master = useRef<gsap.core.Timeline | null>(null)
  const marks = useRef<ScoreMarks | null>(null)
  const score = useRef<IntroScore | null>(null)
  const joinScore = useRef<(() => void) | null>(null)
  const [needsSound, setNeedsSound] = useState(false)
  const [ended, setEnded] = useState(false)
  const introDone = useAppSelector((s) => s.ui.introDone)
  // False while hydrating, true after. The page can hydrate after the preloader has already flipped
  // `introDone` (loading.tsx puts it in its own Suspense boundary), so anything rendered from `introDone`
  // must wait for this or it won't match the server HTML.
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  )

  /* ── The intro plays like a short video once the preloader is done (~12s, skippable) ── */
  useGSAP(
    () => {
      if (!introDone) return
      const q = (sel: string) => `[data-story="${sel}"]`
      // GSAP can't tween to a CSS variable, so resolve the live accent colour.
      const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#8B5CF6'
      const mm = gsap.matchMedia()

      /* Reduced motion: no playback, just the finale as a static hero */
      mm.add(MOTION_REDUCED, () => {
        gsap.set([q('boot'), q('hello')], { autoAlpha: 0 })
        gsap.set([q('finale'), q('finale-char'), q('finale-item')], {
          autoAlpha: 1,
        })
        setEnded(true)
      })

      mm.add(MOTION_OK, () => {
        /* Opening: boot caret → HELLO in its selection frame */
        const opening = gsap
          .timeline({ defaults: { ease: 'expo.out' } })
          .to(q('boot'), {
            autoAlpha: 0,
            duration: 0.4,
            delay: 0.3,
            ease: 'power2.inOut',
          })
          .addLabel('type', '-=0.15')
          .fromTo(q('hello-char'), { y: byHeight(1), opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.04 }, 'type')
          .addLabel('snap', '-=0.45')
          .fromTo(q('hello-frame'), { scale: 1.08, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5 }, 'snap')
          .fromTo(q('hello-chip'), { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.06 }, '-=0.3')
          .fromTo(q('cursor'), { x: 160, y: 120, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.9, ease: 'power3.out' }, '-=0.5')

        const tl = gsap.timeline({
          defaults: { ease: 'power2.inOut', duration: 1 },
        })

        // Pen tool draws the outline, then it fills solid.
        tl.to(q('hello'), { opacity: 0, scale: 0.9, duration: 0.5 }, 0)
          .fromTo(q('sil-wrap'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, DROP)
          .fromTo(q('sil-stroke'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: 'none' }, DROP)
          .fromTo(q('vector-chip'), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.3 }, 0.3)
          .fromTo(q('sil-fill'), { opacity: 0 }, { opacity: 1, duration: 0.4 }, 1.5)
          .to([q('sil-stroke'), q('vector-chip')], { opacity: 0, duration: 0.3 }, 1.7)

        // Name flies in letter by letter (inverts over the silhouette) and lands on a beat.
        tl.fromTo(
          q('name-char'),
          {
            opacity: 0,
            x: () => gsap.utils.random(-260, 260),
            y: () => gsap.utils.random(-180, 220),
            rotation: () => gsap.utils.random(-50, 50),
          },
          {
            opacity: 1,
            x: 0,
            y: 0,
            rotation: 0,
            duration: 0.9,
            stagger: 0.04,
            ease: 'expo.out',
          },
          beat(4) - 0.7, // lands on beat 4
        ).to(q('name-char'), { opacity: 0, y: -50, duration: 0.35, stagger: 0.015 }, beat(4) + 0.75)

        // Role with design-tool annotations.
        tl.fromTo(q('role-line'), { y: byHeight(1.1), opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: 'expo.out' }, beat(6) - 0.1)
          .fromTo(q('role-chip'), { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.3, stagger: 0.1 }, beat(6.83))
          .to([q('role-line'), q('role-chip')], { opacity: 0, y: -30, duration: 0.35 }, beat(8))

        // Dark "Dev mode" toggle — the knob snaps on with a hit.
        tl.to(q('sil-wrap'), { autoAlpha: 0, duration: 0.2 }, 5.35)
          .to(q('bg'), { backgroundColor: DARK_BG, duration: 0.35 }, 5.35)
          .to(q('chrome'), { color: 'rgba(245,247,255,0.55)', duration: 0.35 }, 5.35)
          .fromTo(q('toggle'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.4 }, 5.45)
          .to(
            q('knob'),
            {
              // Travel = track inner width − knob width (measured).
              x: (_: number, el: Element) => {
                const track = (el as HTMLElement).parentElement!
                const pad = parseFloat(getComputedStyle(track).paddingLeft) * 2
                return track.clientWidth - pad - (el as HTMLElement).offsetWidth
              },
              duration: 0.4,
              ease: 'back.inOut(1.6)',
            },
            beat(10) - 0.35, // snaps on at beat 10
          )
          .to(q('switch'), { backgroundColor: accent, duration: 0.3 }, 5.95)
          .to(q('on-label'), { color: accent, duration: 0.2 }, 6.1)
          .fromTo(q('toggle-copy'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.4 }, beat(10))
          .to(q('toggle'), { opacity: 0, y: -24, duration: 0.3 }, 6.9)

        // "Building …" — one beat per word.
        tl.to(q('bg'), { backgroundColor: LIGHT_BG, duration: 0.35 }, 7.1)
          .to(q('chrome'), { color: 'rgba(14,14,17,0.55)', duration: 0.35 }, 7.1)
          .fromTo(q('build'), { opacity: 0 }, { opacity: 1, duration: 0.2 }, 7.25)
          .fromTo(q('underline'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.4 }, 7.3)

        BUILDING.forEach((_, i) => {
          const at = beat(12 + i)
          tl.fromTo(q(`word-${i}`), { y: byHeight(0.8), opacity: 0 }, { y: 0, opacity: 1, duration: 0.25, ease: 'power3.out' }, at)
          tl.fromTo(q(`count-${i}`), { opacity: 0 }, { opacity: 1, duration: 0.15 }, at)
          if (i < BUILDING.length - 1) {
            tl.to(
              q(`word-${i}`),
              {
                y: byHeight(-0.8),
                opacity: 0,
                duration: 0.25,
                ease: 'power3.in',
              },
              at + 0.4,
            )
            tl.to(q(`count-${i}`), { opacity: 0, duration: 0.15 }, at + 0.4)
          }
        })
        tl.to(q('build'), { opacity: 0, duration: 0.25 }, beat(PROCESS_BEAT) - 0.35)

        // How I work: steps slide across, one lighting up per beat as it passes the centre.
        const lastStep = beat(PROCESS_BEAT + STEPS.length - 1)
        tl.fromTo(q('process'), { opacity: 0 }, { opacity: 1, duration: 0.2 }, beat(PROCESS_BEAT) - 0.15).fromTo(
          q('process-row'),
          { x: () => window.innerWidth * 0.1 },
          {
            x: (_: number, el: Element) => -((el as HTMLElement).scrollWidth - window.innerWidth * 0.55),
            duration: lastStep + 0.45 - (beat(PROCESS_BEAT) - 0.15),
            ease: 'none',
          },
          beat(PROCESS_BEAT) - 0.15,
        )

        STEPS.forEach((_, i) => {
          const at = beat(PROCESS_BEAT + i)
          tl.to(
            q(`step-${i}`),
            {
              backgroundColor: accent,
              color: '#ffffff',
              borderColor: accent,
              duration: 0.25,
            },
            at,
          )
        })
        tl.to(q('process'), { opacity: 0, duration: 0.25 }, lastStep + 0.45)

        // Finale — lands on the strongest hit.
        tl.fromTo(q('finale'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, beat(FINALE_BEAT) - 0.35)
          .fromTo(
            q('finale-char'),
            { opacity: 0, y: byHeight(0.6), filter: 'blur(10px)' },
            {
              opacity: 1,
              y: 0,
              filter: 'blur(0px)',
              duration: 0.7,
              stagger: 0.035,
              ease: 'expo.out',
            },
            beat(FINALE_BEAT) - 0.35, // lands on the final hit
          )
          .fromTo(q('finale-item'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.08 }, beat(FINALE_BEAT) + 0.1)

        // Scenes play slightly faster than authored: ≈10s of story after a ≈2s opening.
        tl.timeScale(TIME_SCALE)

        const reel = gsap.timeline({
          onUpdate: () => {
            if (timecode.current) timecode.current.textContent = `00:00:${String(Math.floor(reel.time())).padStart(2, '0')}`
          },
          onComplete: () => setEnded(true),
        })
        reel.add(opening).add(tl, '+=0.2')
        master.current = reel
        setEnded(false)

        // Where the soundtrack's cues fall on the reel (seconds).
        const typeAt = opening.labels.type ?? 0
        marks.current = {
          typing: gsap.utils.toArray(q('hello-char'), root.current).map((_, i) => typeAt + i * 0.04),
          snap: opening.labels.snap ?? 0,
          drop: tl.startTime() + DROP / TIME_SCALE,
        }
        /** Bring the soundtrack in wherever the reel is (the score skips cues that already passed). */
        const join = () => {
          if (score.current || !marks.current || !isSoundOn() || reel.progress() >= 1) return
          score.current = playIntroScore(marks.current, reel.time())
          setNeedsSound(false)
        }
        joinScore.current = join

        // Browsers block sound until the visitor interacts, and a refresh counts as a fresh page. So:
        // play at once if allowed, otherwise the first click / tap / key anywhere brings the music in.
        const gestures = ['pointerdown', 'pointerup', 'touchend', 'keydown'] as const
        const onGesture = (e: Event) => {
          // The intro's own buttons handle sound themselves (restart / skip).
          if (e.target instanceof Element && e.target.closest('[data-intro-controls]')) return
          if (!isSoundOn() || reel.progress() >= 1) return
          unlockAudio()
          const ac = getAudioContext()
          if (ac.state === 'running') join()
          else void ac.resume().then(() => ac.state === 'running' && join())
        }
        const removeGestures = () => gestures.forEach((g) => window.removeEventListener(g, onGesture, true))

        if (canAutoplayAudio()) join()
        else {
          setNeedsSound(isSoundOn())
          gestures.forEach((g) => window.addEventListener(g, onGesture, { capture: true, passive: true }))
          void probeAutoplay().then((ok) => ok && join())
        }

        // While the soundtrack plays, the audio clock leads: if frames stall (busy page, background tab),
        // the reel jumps back in step instead of drifting behind the music.
        const follow = () => {
          if (!score.current || reel.paused()) return
          const want = score.current.time()
          if (want < reel.duration() && Math.abs(reel.time() - want) > 0.08) reel.time(want)
        }
        gsap.ticker.add(follow)

        return () => {
          gsap.ticker.remove(follow)
          removeGestures()
          joinScore.current = null
          score.current?.stop()
          score.current = null
          master.current = null
          marks.current = null
        }
      })
    },
    { scope: root, dependencies: [introDone], revertOnUpdate: true },
  )

  // Jump to the end (and silence the soundtrack).
  const skip = () => {
    if (!master.current) return
    score.current?.stop()
    score.current = null
    master.current.progress(1, true)
    setNeedsSound(false)
    setEnded(true) // onComplete is suppressed along with the cues
  }

  /** Restart the reel; from a click, the soundtrack plays from the top too. */
  const restart = () => {
    score.current?.stop()
    score.current = null
    unlockAudio()
    setEnded(false)
    setNeedsSound(false)
    master.current?.restart()
    if (marks.current && isSoundOn()) score.current = playIntroScore(marks.current)
  }

  // The nav's sound toggle: muting silences the intro at once; unmuting brings the music back in where it is.
  useEffect(
    () =>
      subscribeSound(() => {
        if (isSoundOn()) {
          unlockAudio()
          joinScore.current?.()
          return
        }
        score.current?.stop()
        score.current = null
        setNeedsSound(false)
      }),
    [],
  )

  return (
    <section ref={root} id="home" aria-label={`${profile.name} — introduction`} className="relative">
      <div className="relative isolate h-[100svh] overflow-hidden text-[#0E0E11]">
        {/* Background as its own layer so blend modes see it */}
        <div data-story="bg" aria-hidden="true" className="absolute inset-0 -z-10" style={{ backgroundColor: LIGHT_BG }} />

        {/* ── Editorial frame chrome ── */}
        <div
          data-story="chrome"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 font-mono text-[10px] uppercase tracking-[0.14em] sm:text-[11px]"
          style={{ color: 'rgba(14,14,17,0.55)' }}
        >
          <span className="absolute left-4 top-24 sm:left-8">{profile.name}®</span>
          <span className="absolute right-4 top-24 sm:right-8">Java Full Stack Developer</span>
          <span ref={timecode} className="absolute bottom-5 left-4 sm:left-8">
            00:00:00
          </span>
          <span className="absolute bottom-5 right-4 sm:right-8">Portfolio &apos;26</span>
        </div>

        {/* ── Scene 1: HELLO in a selection frame ── */}
        <div data-story="hello" className="absolute inset-0 grid place-items-center">
          <div className="relative">
            <div data-story="hello-frame" className="absolute -inset-x-6 -inset-y-4 border border-[var(--accent)] sm:-inset-x-10 sm:-inset-y-6">
              {[
                [0, 0],
                [50, 0],
                [100, 0],
                [0, 50],
                [100, 50],
                [0, 100],
                [50, 100],
                [100, 100],
              ].map(([x, y]) => (
                <span
                  key={`${x}-${y}`}
                  className="absolute h-2 w-2 border border-[var(--accent)] bg-white"
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                />
              ))}
              <Chip attr="hello-chip" className="absolute -top-6 left-0">
                &lt;h1&gt; · Hello
              </Chip>
              <Chip attr="hello-chip" className="absolute -bottom-7 left-1/2 -translate-x-1/2">
                Fill × Hug
              </Chip>
            </div>
            <h1 className="font-display text-[clamp(3.5rem,1rem+12vw,11rem)] font-bold leading-[0.9] tracking-[-0.05em]">
              <span className="sr-only">Hello, I&apos;m {profile.name}</span>
              <span aria-hidden="true" className="inline-block overflow-hidden pb-[0.05em]">
                {'HELLO'.split('').map((c, i) => (
                  <span key={i} data-story="hello-char" className="inline-block">
                    {c}
                  </span>
                ))}
                <span data-story="hello-char" className="inline-block text-[var(--accent)]">
                  .
                </span>
              </span>
            </h1>
            {/* Multiplayer cursor */}
            <div data-story="cursor" aria-hidden="true" className="absolute -bottom-20 right-0 flex items-start gap-1 opacity-0 sm:-right-16">
              <svg width="18" height="18" viewBox="0 0 18 18" className="drop-shadow">
                <path d="M2 1l13 7-6 1.5L6.5 16z" fill="var(--accent)" stroke="white" strokeWidth="1.2" />
              </svg>
              <Chip className="mt-3">{FIRST_NAME}</Chip>
            </div>
          </div>
        </div>

        {/* ── Silhouette (pen-drawn, then filled) ── */}
        <div
          data-story="sil-wrap"
          aria-hidden="true"
          className="pointer-events-none invisible absolute bottom-0 left-1/2 h-[62%] -translate-x-1/2 sm:h-[82%]"
          style={{
            aspectRatio: SILHOUETTE_VIEWBOX.split(' ').slice(2).join(' / '),
          }}
        >
          <svg viewBox={SILHOUETTE_VIEWBOX} preserveAspectRatio="xMidYMax meet" className="h-full w-full overflow-visible">
            {/* Backlit portrait cut-out — shares the traced outline's 1122×1076 frame, so the pen line hugs it. */}
            <image data-story="sil-fill" href="/intro/rinshad.webp" width={1122} height={1076} opacity={0} />
            <path
              data-story="sil-stroke"
              d={SILHOUETTE_PATH}
              fill="none"
              stroke="var(--accent)"
              strokeWidth={3}
              vectorEffect="non-scaling-stroke"
              pathLength={1}
              strokeDasharray="1 1"
              strokeDashoffset={1}
            />
          </svg>
          <div
            data-story="vector-chip"
            className="absolute bottom-full left-1/2 mb-3 -translate-x-1/2 whitespace-nowrap opacity-0 sm:bottom-auto sm:left-auto sm:right-[96%] sm:top-[14%] sm:mb-0 sm:translate-x-0"
          >
            <span className="block rounded border border-black/10 bg-white/80 px-2 py-1 font-mono text-[10px] text-black/70 backdrop-blur">
              Vector — rinshad.svg
              <br />
              <span className="text-black/40">{SILHOUETTE_POINTS} points</span>
            </span>
            <Chip className="mt-2">Pen · P</Chip>
          </div>
        </div>

        {/* ── Scene: name (inverts where it crosses the silhouette) ── */}
        <div className="pointer-events-none absolute inset-x-0 bottom-[24svh] flex justify-center px-4 text-white mix-blend-difference">
          <p className="relative font-display text-[clamp(3.2rem,0.8rem+11.5vw,12rem)] font-bold leading-[0.9] tracking-[-0.045em]" aria-hidden="true">
            <Chars words={NAME_WORDS} attr="name-char" cls="opacity-0" />
          </p>
        </div>

        {/* ── Scene: role with annotations ── */}
        <div className="pointer-events-none absolute inset-0 flex items-center px-6 text-white mix-blend-difference sm:px-[8vw]">
          <div
            className="relative font-display text-[clamp(2.8rem,0.5rem+9vw,9.5rem)] font-bold uppercase leading-[0.92] tracking-[-0.04em]"
            aria-hidden="true"
          >
            <span className="block overflow-hidden">
              <span data-story="role-line" className="block opacity-0">
                Java
              </span>
            </span>
            <span className="block overflow-hidden pl-[0.6em]">
              <span data-story="role-line" className="block opacity-0">
                Full Stack
              </span>
            </span>
            <span className="block overflow-hidden">
              <span data-story="role-line" className="block opacity-0">
                Developer<span className="text-white">.</span>
              </span>
            </span>
          </div>
        </div>
        {/* Annotation chips: same layout as the role text but outside the blend, so they keep their colour */}
        <div className="pointer-events-none absolute inset-0 flex items-center px-6 sm:px-[8vw]" aria-hidden="true">
          <div className="relative font-display text-[clamp(2.8rem,0.5rem+9vw,9.5rem)] font-bold uppercase leading-[0.92] tracking-[-0.04em] text-transparent">
            <Chip attr="role-chip" className="absolute -top-7 left-0 opacity-0">
              h1 · 168 · Black
            </Chip>
            <span className="block">Java</span>
            <span className="block pl-[0.6em]">Full Stack</span>
            <span className="block">Developer.</span>
            <Chip attr="role-chip" className="absolute -bottom-7 left-0 opacity-0 xl:bottom-auto xl:-left-24 xl:top-1/2">
              flex · gap 8
            </Chip>
          </div>
        </div>

        {/* ── Scene: Dev mode toggle (dark) ── */}
        <div
          data-story="toggle"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-white opacity-0"
        >
          <p className="mb-6 font-mono text-[11px] uppercase tracking-[0.2em] text-white/40">Toggle / Dev mode</p>
          <div className="flex items-center gap-5 font-mono text-xs uppercase tracking-widest">
            <span className="text-white/40">Off</span>
            <span
              data-story="switch"
              className="relative block h-[clamp(4rem,3rem+3vw,6.5rem)] w-[clamp(8rem,6rem+6vw,13rem)] rounded-full bg-white/15 p-[0.4rem]"
            >
              <span data-story="knob" className="block aspect-square h-full rounded-full bg-white shadow-lg" />
            </span>
            <span data-story="on-label" className="text-white/40">
              On
            </span>
          </div>
          <p data-story="toggle-copy" className="mt-8 font-display text-[clamp(1.8rem,1rem+3vw,3.5rem)] font-bold tracking-tight opacity-0">
            Reliable <span className="text-[var(--accent)]">+</span> scalable.
          </p>
        </div>

        {/* ── Scene: Building … ── */}
        <div data-story="build" aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 opacity-0">
          <div className="relative">
            <p className="absolute -top-8 left-1/2 -translate-x-1/2 font-mono text-[11px] tracking-widest text-black/50">
              {BUILDING.map((_, i) => (
                <span key={i} data-story={`count-${i}`} className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap opacity-0">
                  {String(i + 1).padStart(2, '0')} / {String(BUILDING.length).padStart(2, '0')}
                </span>
              ))}
            </p>
            <p className="flex flex-wrap items-baseline justify-center gap-x-[0.3em] font-display text-[clamp(2rem,1rem+4.2vw,5rem)] tracking-[-0.03em]">
              <span className="relative font-normal">
                Building
                <svg viewBox="0 0 200 20" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-3 w-full overflow-visible">
                  <path
                    data-story="underline"
                    d="M2 12 C 40 4, 80 16, 120 9 S 180 6, 198 11"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    pathLength={1}
                    strokeDasharray="1 1"
                    strokeDashoffset={1}
                  />
                </svg>
              </span>
              <span className="relative inline-grid overflow-hidden font-bold">
                {BUILDING.map((w, i) => (
                  <span key={w} data-story={`word-${i}`} className="col-start-1 row-start-1 whitespace-nowrap opacity-0">
                    {w}
                  </span>
                ))}
              </span>
            </p>
          </div>
        </div>

        {/* ── Scene: How I work ── */}
        <div data-story="process" aria-hidden="true" className="pointer-events-none absolute inset-0 flex flex-col justify-center opacity-0">
          <p className="absolute left-4 top-[26%] font-display text-xl sm:left-[8vw] sm:text-2xl">
            <span className="border-b-2 border-[var(--accent)] pb-1">How I work</span>
          </p>
          <div data-story="process-row" className="flex items-center gap-4 whitespace-nowrap pl-[40vw] sm:gap-6">
            {STEPS.map((s, i) => (
              <div key={s} className="flex items-center gap-4 sm:gap-6">
                <div className="flex flex-col items-start gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-black/40">Step {String(i + 1).padStart(2, '0')}</span>
                  <span
                    data-story={`step-${i}`}
                    className="rounded-full border-2 border-black px-[0.7em] py-[0.25em] font-display text-[clamp(2rem,1rem+4vw,5rem)] font-bold leading-none tracking-[-0.03em]"
                  >
                    {s}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <svg width="120" height="40" viewBox="0 0 120 40" className="mt-6 shrink-0">
                    <path d="M4 20 C 30 0, 50 40, 76 20 S 100 14, 112 20" fill="none" stroke="var(--accent)" strokeWidth="2.5" />
                    <path d="M106 14 l8 6 -8 6" fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    <circle cx="4" cy="20" r="3" fill="var(--accent)" />
                  </svg>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* ── Finale ── */}
        <div data-story="finale" className="invisible absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <h2 className="relative font-display text-[clamp(3rem,1rem+9vw,9.5rem)] font-bold leading-[0.9] tracking-[-0.05em]">
            <span className="sr-only">{profile.name}</span>
            <span aria-hidden="true" className="relative inline-block">
              <Chars words={NAME_WORDS} attr="finale-char" />
              <span data-story="finale-char" className="inline-block text-[var(--accent)]">
                .
              </span>
            </span>
          </h2>
          <p data-story="finale-item" className="mt-4 font-display text-sm font-bold uppercase tracking-[0.2em] sm:text-base">
            Java Full Stack Developer
          </p>
          <p data-story="finale-item" className="mt-2 font-mono text-[10px] uppercase tracking-[0.22em] text-black/60 sm:text-xs">
            Java · Spring Boot · Microservices · React
          </p>
          <p data-story="finale-item" className="mt-6 text-base text-black/60 sm:text-lg">
            Let&apos;s build something reliable.
          </p>
          <div data-story="finale-item" className="mt-8 flex flex-wrap justify-center gap-3">
            <MagneticButton href={WORK_PATH} className="bg-[#0E0E11]! text-white!">
              Explore My Work
              <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
            </MagneticButton>
            <MagneticButton
              href={profile.resume.href}
              download={profile.resume.fileName}
              variant="outline"
              className="border-black/20! bg-transparent! text-[#0E0E11]!"
            >
              <Download size={16} />
              Resume
            </MagneticButton>
          </div>
        </div>

        {/* Player control: skip while playing, replay once finished */}
        {introDone && hydrated && (
          // Frosted pill so the controls stay readable over the photo and the dark scene.
          <div
            data-intro-controls
            className="absolute bottom-3 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-full bg-[#ECECEF]/80 p-0.5 font-mono text-[10px] uppercase tracking-[0.25em] text-[#0E0E11]/70 backdrop-blur-md sm:text-[11px]"
          >
            {/* Browsers block sound until the visitor interacts, so offer to restart with the soundtrack. */}
            {needsSound && !ended && (
              <button
                type="button"
                onClick={restart}
                className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full bg-[var(--accent)] px-4 text-white underline-offset-4 hover:underline"
              >
                <Volume2 size={13} className="animate-pulse" /> Sound on
              </button>
            )}
            <button
              type="button"
              onClick={ended ? restart : skip}
              className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full px-4 underline-offset-4 hover:underline"
            >
              {ended ? (
                <>
                  <RotateCcw size={13} /> Replay
                </>
              ) : (
                <>
                  Skip intro <FastForward size={13} />
                </>
              )}
            </button>
          </div>
        )}

        {/* Boot screen: dark with a blinking caret (fades on load) */}
        <div
          data-story="boot"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-40 grid place-items-center"
          style={{ backgroundColor: DARK_BG }}
        >
          <span className="animate-blink block h-12 w-[3px] bg-[#C8F560]" />
        </div>
      </div>
    </section>
  )
}
