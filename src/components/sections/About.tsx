'use client'

import { useEffect, useRef, useState } from 'react'
import { profile } from '@/data/profile'
import { Brackets } from '@/components/ui/Anime'
import { MOTION_OK, gsap, useGSAP } from '@/lib/animations'

/* An anime "character profile" episode. Everything here is original artwork built from CSS/SVG plus
   Rinshad's own portrait cut-out; the section keeps its own red-black palette in both themes. */

const [FIRST] = profile.name.toUpperCase().split(/\s+/)
const KATAKANA = 'リンシャド' // "Rinshad"
const RED = '#FF2D3D'
const STACK = Array.isArray(profile.snapshot.stack) ? profile.snapshot.stack : []

/** Live local time in Kozhikode (IST). Rendered after mount so server and client markup match. */
function LocalTime() {
  const [time, setTime] = useState<string | null>(null)
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' })
    const update = () => setTime(fmt.format(new Date()))
    update()
    const id = window.setInterval(update, 30_000)
    return () => window.clearInterval(id)
  }, [])
  return <span className="tabular-nums">{time ?? '--:--'}</span>
}

/** A jagged lightning bolt that flickers (see .anime-bolt). */
function Bolt({ d, className, delay = 0 }: { d: string; className: string; delay?: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 200" className={`anime-bolt pointer-events-none absolute ${className}`} style={{ animationDelay: `${delay}s` }}>
      <path d={d} fill="none" stroke="#FFE4E6" strokeWidth={2.2} strokeLinejoin="bevel" />
      <path d={d} fill="none" stroke={RED} strokeWidth={6} strokeLinejoin="bevel" opacity={0.45} />
    </svg>
  )
}

const BOLTS = [
  'M60 0L42 46L58 52L30 104L48 110L18 200',
  'M40 0L58 38L44 44L70 92L52 98L80 160L66 164L84 200',
  'M70 0L50 60L66 64L40 120L56 126L36 200',
]

/** Corner brackets for the "status window". */
export function About() {
  const root = useRef<HTMLElement>(null)

  // Impact-frame entrance: white flash, the portrait punches in, panels slam into place.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        const q = (s: string) => `[data-anime="${s}"]`
        gsap
          .timeline({
            delay: 0.1,
            defaults: { ease: 'expo.out' },
            scrollTrigger: { trigger: root.current, start: 'top 80%', once: true },
          })
          .fromTo(q('flash'), { opacity: 1 }, { opacity: 0, duration: 0.6, ease: 'power2.out' })
          .fromTo(q('panel'), { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.7, ease: 'expo.inOut' }, 0)
          .fromTo(q('portrait'), { scale: 1.25, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.1 }, 0.25)
          .fromTo(q('kana'), { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.5 }, 0.35)
          .fromTo(
            q('name'),
            { opacity: 0, x: -80, skewX: -24 },
            { opacity: 1, x: 0, skewX: 0, duration: 0.8, stagger: 0.08, clearProps: 'transform' },
            0.4,
          )
          // A quick shake as the name lands, like a hit in a fight scene.
          .fromTo(root.current!.querySelector('[data-anime="stage"]'), { x: 0 }, { x: 6, duration: 0.05, repeat: 5, yoyo: true, ease: 'none', clearProps: 'x' }, 0.75)
          .fromTo(q('in'), { opacity: 0, y: 28, rotate: -1.5 }, { opacity: 1, y: 0, rotate: 0, duration: 0.7, stagger: 0.09, clearProps: 'transform' }, 0.7)
      })
    },
    { scope: root },
  )

  return (
    <section
      ref={root}
      id="about"
      aria-labelledby="about-title"
      className="relative isolate overflow-clip bg-[#0B0B0F] pb-[clamp(4rem,9vw,8rem)] pt-[calc(var(--nav-h)+clamp(2rem,5vw,4rem))] text-[#F5F5F7]"
    >
      {/* Atmosphere: red glow, radiating speed lines, halftone dots, a giant vertical katakana watermark */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-40 top-0 h-[42rem] w-[42rem] rounded-full bg-[#FF2D3D]/20 blur-[140px]" />
        <div className="absolute -right-40 bottom-0 h-[30rem] w-[30rem] rounded-full bg-[#7F1D1D]/30 blur-[120px]" />
        <div className="anime-speedlines absolute inset-0" />
        <div className="anime-halftone absolute inset-0" />
        <p className="absolute -right-4 top-[calc(var(--nav-h)+1rem)] select-none font-display text-[clamp(6rem,14vw,13rem)] font-bold leading-none text-white/[0.04] [writing-mode:vertical-rl]">
          {KATAKANA}
        </p>
      </div>
      <div data-anime="flash" aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 bg-white opacity-0" />

      <div data-anime="stage" className="container-x">
        {/* Episode header */}
        <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-white/50">
          <p className="flex items-center gap-3">
            <span className="text-[#FF2D3D]">01</span>
            <span className="h-px w-10 bg-white/20" />
            About
          </p>
          <p className="flex items-center gap-2">
            <span className="font-sans text-xs tracking-normal text-[#FF2D3D]">第一話</span>
            Episode 01 — Origin
          </p>
        </div>

        <div className="mt-8 grid gap-10 lg:mt-12 lg:grid-cols-12 lg:gap-12">
          {/* ── Hero panel: the portrait, anime-treated ── */}
          <figure
            data-anime="panel"
            className="anime-panel relative h-[26rem] overflow-hidden sm:h-[34rem] lg:sticky lg:top-[calc(var(--nav-h)+1.5rem)] lg:col-span-5 lg:h-[min(44rem,calc(100svh-var(--nav-h)-3rem))] lg:self-start"
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,#C1121F_0%,#5C0A14_45%,#120307_100%)]" />
            <div aria-hidden="true" className="anime-speedlines anime-speedlines--panel absolute inset-0" />

            {/* The portrait box keeps the photo's proportions, so the sun and ring stay centred on the head. */}
            <div data-anime="portrait" className="anime-portrait absolute bottom-0 left-1/2 aspect-[1122/1076] h-[84%] -translate-x-1/2">
              {/* Cream "sun" behind the head */}
              <div
                aria-hidden="true"
                className="absolute left-1/2 top-[29%] aspect-square w-[68%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F4EBDD] shadow-[0_0_80px_20px_rgba(255,45,61,0.45)]"
              />
              <svg aria-hidden="true" viewBox="0 0 100 100" className="anime-ring absolute left-1/2 top-[29%] w-[86%] -translate-x-1/2 -translate-y-1/2">
                <circle cx="50" cy="50" r="48" fill="none" stroke="#F4EBDD" strokeWidth="1.4" strokeDasharray="60 15.4" opacity="0.85" />
              </svg>
              {/* eslint-disable-next-line @next/next/no-img-element -- static cut-out with alpha; next/image adds nothing here */}
              <img src="/intro/rinshad.webp" alt={`${profile.name}, illustrated in a red anime style`} className="relative h-full w-full" />
              <span aria-hidden="true" className="anime-portrait__tint" />
            </div>

            <Bolt d={BOLTS[0]!} className="-left-2 top-6 h-48 w-24" />
            <Bolt d={BOLTS[1]!} className="right-2 top-24 h-56 w-28" delay={0.9} />
            <Bolt d={BOLTS[2]!} className="bottom-24 left-6 h-40 w-20" delay={1.7} />

            {/* Panel captions */}
            <figcaption className="absolute left-4 top-4 flex flex-col gap-1 font-mono text-[10px] uppercase tracking-[0.25em]">
              <span className="w-fit bg-black px-2 py-1 text-white">Character file</span>
              <span className="w-fit bg-[#FF2D3D] px-2 py-1 text-white">No. 001</span>
            </figcaption>
            <p
              aria-hidden="true"
              className="absolute bottom-4 right-4 font-sans text-4xl font-black leading-none text-white [text-shadow:0_0_18px_rgba(255,45,61,0.9)] [writing-mode:vertical-rl] sm:text-5xl"
            >
              開発者
            </p>
          </figure>

          {/* ── Story side ── */}
          <div className="flex flex-col gap-8 lg:col-span-7">
            <div>
              <p data-anime="kana" className="font-sans text-lg font-bold tracking-[0.3em] text-[#FF2D3D] sm:text-xl">
                {KATAKANA}
              </p>
              <h1 id="about-title" className="mt-2 font-display font-bold uppercase leading-[0.82] tracking-[-0.05em]">
                <span data-anime="name" className="block text-[clamp(3.6rem,1rem+10vw,9.5rem)] [text-shadow:4px_4px_0_#FF2D3D]">
                  {FIRST}
                </span>
              </h1>
              <p data-anime="in" className="mt-5 inline-flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em] text-white/70 sm:text-sm">
                <span className="bg-[#FF2D3D] px-2 py-1 font-bold text-white">Class</span>
                {profile.role}
              </p>
            </div>

            {/* Narration boxes (manga style) */}
            <div className="space-y-4">
              {profile.bio.map((p, i) => (
                <p
                  key={i}
                  data-anime="in"
                  className={
                    i === 0
                      ? 'anime-box font-display text-xl leading-snug text-white sm:text-2xl'
                      : 'anime-box anime-box--quiet text-[15px] leading-relaxed text-white/75 sm:text-base'
                  }
                >
                  {p}
                </p>
              ))}
            </div>

            {/* Status window */}
            <div data-anime="in" className="relative border border-white/15 bg-white/[0.03] p-5 backdrop-blur-sm sm:p-6">
              <Brackets />
              <p className="mb-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.3em] text-[#FF2D3D]">
                <span>[ Status ]</span>
                <span className="flex items-center gap-2 text-emerald-400">
                  <span className="h-1.5 w-1.5 animate-blink rounded-full bg-emerald-400" aria-hidden="true" />
                  Active
                </span>
              </p>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-4 font-mono text-[11px] uppercase tracking-[0.14em] sm:grid-cols-4 sm:text-xs">
                <div>
                  <dt className="text-white/45">Class</dt>
                  <dd className="mt-1 text-white">Full Stack</dd>
                </div>
                <div>
                  <dt className="text-white/45">Base</dt>
                  <dd className="mt-1 text-white">{profile.location}</dd>
                </div>
                <div>
                  <dt className="text-white/45">Local time</dt>
                  <dd className="mt-1 text-white">
                    <LocalTime /> IST
                  </dd>
                </div>
                <div>
                  <dt className="text-white/45">Quest</dt>
                  <dd className="mt-1 text-emerald-400">{profile.availability.label}</dd>
                </div>
              </dl>
              <div className="mt-5 border-t border-white/10 pt-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/45">Main weapons</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {STACK.map((s) => (
                    <li key={s} className="anime-chip font-mono text-xs uppercase tracking-[0.12em]">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* ── Techniques ── */}
        <div className="mt-16 lg:mt-20">
          <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.25em] text-white/50">
            <span className="font-sans text-base tracking-normal text-[#FF2D3D]">技</span>
            Signature techniques
            <span className="h-px flex-1 bg-white/10" />
          </p>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {profile.cards.map((card, i) => (
              <li key={card.title} data-anime="in" className="anime-technique group relative overflow-hidden p-6 sm:p-7">
                <span aria-hidden="true" className="anime-technique__lines" />
                <p className="relative flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.25em] text-[#FF2D3D]">
                  <span>技 · {String(i + 1).padStart(2, '0')}</span>
                  <span className="font-display text-5xl font-bold leading-none text-white/[0.07] transition-colors duration-300 group-hover:text-[#FF2D3D]/30">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </p>
                <h2 className="relative mt-4 font-display text-xl font-bold uppercase tracking-tight text-white sm:text-2xl">{card.title}</h2>
                <p className="relative mt-3 text-sm leading-relaxed text-white/70 sm:text-[15px]">{card.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
