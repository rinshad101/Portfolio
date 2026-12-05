'use client'

import { ArrowRight, Download, FastForward, RotateCcw } from 'lucide-react'
import { useRef, useState } from 'react'
import { MagneticButton } from '@/components/ui/MagneticButton'
import { WORK_PATH, profile } from '@/data/profile'
import { SILHOUETTE_PATH, SILHOUETTE_POINTS, SILHOUETTE_VIEWBOX } from '@/data/silhouettePath'
import { MOTION_OK, MOTION_REDUCED, gsap, useGSAP } from '@/lib/animations'
import { useAppSelector } from '@/store/hooks'

/* ─────────────────────────── Content ─────────────────────────── */

/** Pixel offset relative to an element's own height. */
const byHeight = (factor: number) => (_: number, el: Element) => (el as HTMLElement).offsetHeight * factor

const NAME_WORDS = profile.name.toUpperCase().split(/\s+/)
const FIRST_NAME = profile.name.split(/\s+/)[0] ?? profile.name
const BUILDING = ['REST APIs', 'Microservices', 'Secure Auth', 'React UIs']
const STEPS = ['Plan', 'Design', 'Code', 'Test', 'Ship']
const TAGS = ['Java', 'Spring Boot', 'Microservices', 'REST APIs', 'React', 'Docker']

/* Stage palette — light editorial frame like a design tool canvas. */
const LIGHT_BG = '#ECECEF'
const DARK_BG = '#0B0B0F'
const INK = '#0E0E11'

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

/** Name copies used for the periodic RGB-split glitch. */
function GlitchLayers() {
  const text = NAME_WORDS.join(' ')
  return (
    <span data-story="glitch" className="pointer-events-none absolute inset-0 opacity-0" aria-hidden="true">
      <span className="name-glitch name-glitch--a whitespace-nowrap">{text}</span>
      <span className="name-glitch name-glitch--b whitespace-nowrap">{text}</span>
    </span>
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

/* ─────────────────────────── Component ─────────────────────────── */

export function IntroStory() {
  const root = useRef<HTMLElement>(null)
  const timecode = useRef<HTMLSpanElement>(null)
  const master = useRef<gsap.core.Timeline | null>(null)
  const [ended, setEnded] = useState(false)
  const introDone = useAppSelector((s) => s.ui.introDone)

  /* ── The intro plays like a short video once the preloader is done (~18s, skippable) ── */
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
        gsap.set([q('finale'), q('finale-char'), q('finale-item')], { autoAlpha: 1 })
        setEnded(true)
      })

      mm.add(MOTION_OK, () => {
        /* Opening: boot caret → HELLO in its selection frame */
        const opening = gsap
          .timeline({ defaults: { ease: 'expo.out' } })
          .to(q('boot'), { autoAlpha: 0, duration: 0.5, delay: 0.4, ease: 'power2.inOut' })
          .fromTo(q('hello-char'), { y: byHeight(1), opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.05 }, '-=0.2')
          .fromTo(q('hello-frame'), { scale: 1.08, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6 }, '-=0.5')
          .fromTo(q('hello-chip'), { opacity: 0 }, { opacity: 1, duration: 0.5, stagger: 0.08 }, '-=0.3')
          .fromTo(q('cursor'), { x: 160, y: 120, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 1.1, ease: 'power3.out' }, '-=0.6')

        const tl = gsap.timeline({ defaults: { ease: 'power2.inOut', duration: 1 } })

        tl.addLabel('pen')
          .to(q('hello'), { opacity: 0, scale: 0.9, duration: 0.8 }, 0)
          // Pen tool draws the outline…
          .fromTo(q('sil-wrap'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, 0.5)
          .fromTo(q('sil-stroke'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2, ease: 'none' }, 0.5)
          .fromTo(q('vector-chip'), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.4 }, 0.6)
          // …then fills solid.
          .fromTo(q('sil-fill'), { opacity: 0 }, { opacity: 1, duration: 0.7 }, 2.4)
          .to([q('sil-stroke'), q('vector-chip')], { opacity: 0, duration: 0.5 }, 2.8)

          // Name flies in letter by letter (inverts over the silhouette).
          .addLabel('name', 3.2)
          .fromTo(
            q('name-char'),
            {
              opacity: 0,
              x: () => gsap.utils.random(-260, 260),
              y: () => gsap.utils.random(-180, 220),
              rotation: () => gsap.utils.random(-50, 50),
            },
            { opacity: 1, x: 0, y: 0, rotation: 0, duration: 1.3, stagger: 0.06, ease: 'expo.out' },
            'name',
          )
          .fromTo(q('glitch'), { opacity: 0 }, { opacity: 1, duration: 0.1 }, 'name+=1.4')
          .to(q('glitch'), { opacity: 0, duration: 0.1 }, 'name+=2.3')
          .to(q('name-char'), { opacity: 0, y: -60, duration: 0.6, stagger: 0.02 }, 'name+=2.3')

          // Role with design-tool annotations.
          .addLabel('role', 5.8)
          .fromTo(q('role-line'), { y: byHeight(1.1), opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.15, ease: 'expo.out' }, 'role')
          .fromTo(q('role-chip'), { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.4, stagger: 0.15 }, 'role+=0.5')
          .to([q('role-line'), q('role-chip')], { opacity: 0, y: -40, duration: 0.6 }, 'role+=1.8')

          // Giant </> over a blurred silhouette.
          .addLabel('big', 8.2)
          .to(q('sil-wrap'), { filter: 'blur(14px)', opacity: 0.35, duration: 0.8 }, 'big')
          .fromTo(q('big'), { scale: 1.35, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.9, ease: 'expo.out' }, 'big+=0.1')
          .to(q('big'), { opacity: 0, scale: 0.92, duration: 0.5 }, 'big+=1.6')

          // Dark "Dev mode" toggle.
          .addLabel('toggle', 10.4)
          .to(q('sil-wrap'), { autoAlpha: 0, duration: 0.4 }, 'toggle')
          .to(q('bg'), { backgroundColor: DARK_BG, duration: 0.5 }, 'toggle')
          .to(q('chrome'), { color: 'rgba(245,247,255,0.55)', duration: 0.5 }, 'toggle')
          .fromTo(q('toggle'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6 }, 'toggle+=0.2')
          .to(
            q('knob'),
            {
              // Travel = track inner width − knob width (measured, so it survives pin refreshes).
              x: (_: number, el: Element) => {
                const track = (el as HTMLElement).parentElement!
                const pad = parseFloat(getComputedStyle(track).paddingLeft) * 2
                return track.clientWidth - pad - (el as HTMLElement).offsetWidth
              },
              duration: 0.6,
              ease: 'back.inOut(1.6)',
            },
            'toggle+=0.9',
          )
          .to(q('switch'), { backgroundColor: accent, duration: 0.5 }, 'toggle+=0.9')
          .to(q('on-label'), { color: accent, duration: 0.3 }, 'toggle+=1.2')
          .fromTo(q('toggle-copy'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5 }, 'toggle+=1.2')
          .to(q('toggle'), { opacity: 0, y: -30, duration: 0.5 }, 'toggle+=2.2')
          .to(q('bg'), { backgroundColor: LIGHT_BG, duration: 0.5 }, 'toggle+=2.4')
          .to(q('chrome'), { color: 'rgba(14,14,17,0.55)', duration: 0.5 }, 'toggle+=2.4')

          // "Building …" with rotating words.
          .addLabel('build', 13.2)
          .fromTo(q('build'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 'build')
          .fromTo(q('underline'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6 }, 'build+=0.1')

        BUILDING.forEach((_, i) => {
          const at = 13.4 + i * 0.75
          tl.fromTo(q(`word-${i}`), { y: byHeight(0.8), opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out' }, at)
          tl.fromTo(q(`count-${i}`), { opacity: 0 }, { opacity: 1, duration: 0.2 }, at)
          if (i < BUILDING.length - 1) {
            tl.to(q(`word-${i}`), { y: byHeight(-0.8), opacity: 0, duration: 0.35, ease: 'power3.in' }, at + 0.55)
            tl.to(q(`count-${i}`), { opacity: 0, duration: 0.2 }, at + 0.55)
          }
        })

        tl.to(q('build'), { opacity: 0, duration: 0.4 }, 16.6)

          // How I work: steps slide across, each filling as it reaches the centre.
          .addLabel('process', 17)
          .fromTo(q('process'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 'process')
          .fromTo(
            q('process-row'),
            { x: () => window.innerWidth * 0.1 },
            { x: (_: number, el: Element) => -((el as HTMLElement).scrollWidth - window.innerWidth * 0.55), duration: 2.4, ease: 'none' },
            'process',
          )

        STEPS.forEach((_, i) => {
          tl.to(q(`step-${i}`), { backgroundColor: accent, color: '#ffffff', borderColor: accent, duration: 0.2 }, 17.1 + i * 0.45)
        })

        tl.to(q('process'), { opacity: 0, duration: 0.3 }, 19.5)
          // Light-streak wipe.
          .fromTo(q('wipe'), { x: () => -window.innerWidth, opacity: 1 }, { x: () => window.innerWidth * 1.2, duration: 0.8, ease: 'power2.inOut' }, 19.4)
          .set(q('wipe'), { opacity: 0 }, 20.2)

          // Summary card.
          .addLabel('summary', 20)
          .fromTo(q('summary-item'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: 'expo.out' }, 'summary')
          .fromTo(q('squiggle'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5 }, 'summary+=0.5')
          .to(q('summary-item'), { opacity: 0, y: -30, duration: 0.4, stagger: 0.03 }, 'summary+=1.6')

          // Finale.
          .addLabel('finale', 22.1)
          .fromTo(q('finale'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 }, 'finale')
          .fromTo(q('finale-char'), { opacity: 0, y: byHeight(0.6), filter: 'blur(10px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.8, stagger: 0.04, ease: 'expo.out' }, 'finale')
          .fromTo(q('finale-item'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.1 }, 'finale+=0.5')

        // The story scenes play a little faster than authored so the whole cut stays short.
        tl.timeScale(1.45)

        const reel = gsap.timeline({
          onUpdate: () => {
            if (timecode.current) timecode.current.textContent = `00:00:${String(Math.floor(reel.time())).padStart(2, '0')}`
          },
          onComplete: () => setEnded(true),
        })
        reel.add(opening).add(tl, '+=0.5')
        master.current = reel
        setEnded(false)

        return () => {
          master.current = null
        }
      })
    },
    { scope: root, dependencies: [introDone], revertOnUpdate: true },
  )

  const skip = () => master.current?.progress(1)
  const replay = () => {
    setEnded(false)
    master.current?.restart()
  }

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
              {[[0, 0], [50, 0], [100, 0], [0, 50], [100, 50], [0, 100], [50, 100], [100, 100]].map(([x, y]) => (
                <span
                  key={`${x}-${y}`}
                  className="absolute h-2 w-2 border border-[var(--accent)] bg-white"
                  style={{ left: `${x}%`, top: `${y}%`, transform: 'translate(-50%, -50%)' }}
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
          className="pointer-events-none invisible absolute bottom-0 left-1/2 h-[60%] -translate-x-[52%] sm:h-[84%] sm:-translate-x-[38%]"
          style={{ aspectRatio: SILHOUETTE_VIEWBOX.split(' ').slice(2).join(' / ') }}
        >
          <svg viewBox={SILHOUETTE_VIEWBOX} preserveAspectRatio="xMidYMax meet" className="h-full w-full overflow-visible">
            <path data-story="sil-fill" d={SILHOUETTE_PATH} fill={INK} opacity={0} />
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
          <div data-story="vector-chip" className="absolute left-[8%] top-[18%] opacity-0">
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
            <GlitchLayers />
          </p>
        </div>

        {/* ── Scene: role with annotations ── */}
        <div className="pointer-events-none absolute inset-0 flex items-center px-6 text-white mix-blend-difference sm:px-[8vw]">
          <div className="relative font-display text-[clamp(2.8rem,0.5rem+9vw,9.5rem)] font-bold uppercase leading-[0.92] tracking-[-0.04em]" aria-hidden="true">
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

        {/* ── Scene: giant </> ── */}
        <div data-story="big" aria-hidden="true" className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center opacity-0">
          <p className="font-display text-[clamp(6rem,2rem+20vw,20rem)] font-bold leading-none tracking-[-0.06em]">
            &lt;<span className="text-[var(--accent)]">/</span>&gt;
          </p>
          <p className="mt-4 font-display text-xs font-bold uppercase tracking-[0.35em] sm:text-sm">Java · Full Stack</p>
        </div>

        {/* ── Scene: Dev mode toggle (dark) ── */}
        <div data-story="toggle" aria-hidden="true" className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-white opacity-0">
          <p className="mb-6 font-mono text-[11px] uppercase tracking-[0.2em] text-white/40">Toggle / Dev mode</p>
          <div className="flex items-center gap-5 font-mono text-xs uppercase tracking-widest">
            <span className="text-white/40">Off</span>
            <span data-story="switch" className="relative block h-[clamp(4rem,3rem+3vw,6.5rem)] w-[clamp(8rem,6rem+6vw,13rem)] rounded-full bg-white/15 p-[0.4rem]">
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
                  <path data-story="underline" d="M2 12 C 40 4, 80 16, 120 9 S 180 6, 198 11" fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1} />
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
                  <span data-story={`step-${i}`} className="rounded-full border-2 border-black px-[0.7em] py-[0.25em] font-display text-[clamp(2rem,1rem+4vw,5rem)] font-bold leading-none tracking-[-0.03em]">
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

        {/* ── Wipe streak ── */}
        <div data-story="wipe" aria-hidden="true" className="pointer-events-none absolute inset-y-[40%] left-0 w-[70%] opacity-0 [background:linear-gradient(90deg,transparent,rgba(14,14,17,0.55),transparent)] blur-xl" />

        {/* ── Scene: Summary card ── */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center px-6 sm:px-[8vw]">
          <div className="w-full max-w-5xl">
            <p data-story="summary-item" className="font-display text-[clamp(2.6rem,1rem+6vw,6.5rem)] font-bold leading-none tracking-[-0.045em] opacity-0">
              {profile.name.toUpperCase()}
            </p>
            <div data-story="summary-item" className="mt-4 h-px w-full bg-black/60 opacity-0" />
            <div data-story="summary-item" className="mt-4 flex items-baseline justify-between font-display text-[clamp(1.1rem,0.8rem+1.4vw,2rem)] font-bold uppercase opacity-0">
              <span>Java Full Stack</span>
              <span>Developer</span>
            </div>
            <p data-story="summary-item" className="mt-3 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-black/70 opacity-0 sm:text-xs">
              {TAGS.join(' · ')}
            </p>
            <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
              <span data-story="summary-item" className="rounded-full bg-[var(--accent)] px-4 py-1.5 font-mono text-[11px] font-medium uppercase tracking-widest text-white opacity-0">
                {profile.availability.label}
              </span>
              <span data-story="summary-item" className="relative font-display text-[clamp(2.6rem,1rem+6vw,6.5rem)] font-bold leading-none tracking-[-0.045em] opacity-0">
                Since 2024<span className="text-[var(--accent)]">.</span>
                <svg viewBox="0 0 300 24" preserveAspectRatio="none" className="absolute -bottom-4 left-0 h-4 w-full overflow-visible">
                  <path data-story="squiggle" d="M2 14 C 50 2, 90 22, 150 12 S 250 4, 298 14" fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1} />
                </svg>
              </span>
            </div>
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
            <MagneticButton href={profile.resume.href} download={profile.resume.fileName} variant="outline" className="border-black/20! bg-transparent! text-[#0E0E11]!">
              <Download size={16} />
              Resume
            </MagneticButton>
          </div>
        </div>

        {/* Player control: skip while playing, replay once finished */}
        {introDone && (
          <button
            type="button"
            onClick={ended ? replay : skip}
            data-story="chrome"
            style={{ color: 'rgba(14,14,17,0.55)' }}
            className="absolute bottom-3 left-1/2 z-30 inline-flex min-h-11 -translate-x-1/2 items-center gap-2 rounded-full px-4 font-mono text-[10px] uppercase tracking-[0.25em] underline-offset-4 hover:underline sm:text-[11px]"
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
        )}

        {/* Boot screen: dark with a blinking caret (fades on load) */}
        <div data-story="boot" aria-hidden="true" className="pointer-events-none absolute inset-0 z-40 grid place-items-center" style={{ backgroundColor: DARK_BG }}>
          <span className="animate-blink block h-12 w-[3px] bg-[#C8F560]" />
        </div>
      </div>
    </section>
  )
}
