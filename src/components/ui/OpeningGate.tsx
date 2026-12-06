'use client'

import { Play } from 'lucide-react'
import { useEffect, useRef, type CSSProperties, type PointerEvent } from 'react'

/* The start screen of the anime opening, built to pull the eye (and the cursor) to the play button:
   speed lines that aim at the cursor, parallax layers, a teaser silhouette, shockwave rings, an orbiting
   "press play" ring, a magnetic button, lightning flickers and a blinking game-style prompt.
   Space / Enter also starts the episode. */

const ORBIT = 'PRESS PLAY ✦ 再生 ✦ EPISODE 00 ✦ PRESS PLAY ✦ 再生 ✦ EPISODE 00 ✦ '

const TEASERS = [
  { kanji: '斬', label: 'The slash' },
  { kanji: '名', label: 'Name slam' },
  { kanji: '限', label: 'Limit break' },
  { kanji: '任', label: 'Missions' },
]

const BOLT = 'M30 0 L8 52 L26 52 L4 120 L48 40 L28 40 L44 0 Z'

interface OpeningGateProps {
  onPlay: () => void
  leaving: boolean
}

export function OpeningGate({ onPlay, leaving }: OpeningGateProps) {
  const root = useRef<HTMLDivElement>(null)
  const magnet = useRef<HTMLDivElement>(null)
  const frame = useRef(0)

  // Space / Enter anywhere starts the episode (a key press also lets the browser play sound).
  useEffect(() => {
    if (leaving) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== ' ' && e.key !== 'Enter') return
      const t = e.target as HTMLElement | null
      if (t?.closest('a, button, input, textarea, select, [contenteditable="true"]')) return
      e.preventDefault()
      onPlay()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onPlay, leaving])

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  /** Cursor drives the speed-line focus, the parallax layers and the magnetic pull on the button. */
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    const { clientX, clientY } = e
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      const el = root.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const px = ((clientX - r.left) / r.width) * 2 - 1
      const py = ((clientY - r.top) / r.height) * 2 - 1
      el.style.setProperty('--px', px.toFixed(3))
      el.style.setProperty('--py', py.toFixed(3))
      el.style.setProperty('--sl-x', `${50 + px * 18}%`)
      el.style.setProperty('--sl-y', `${50 + py * 18}%`)

      const m = magnet.current
      if (!m) return
      const b = m.getBoundingClientRect()
      const dx = clientX - (b.left + b.width / 2)
      const dy = clientY - (b.top + b.height / 2)
      const near = Math.hypot(dx, dy) < 220
      m.style.transform = near ? `translate(${dx * 0.28}px, ${dy * 0.28}px)` : ''
    })
  }

  const onLeave = () => {
    const el = root.current
    if (!el) return
    el.style.setProperty('--px', '0')
    el.style.setProperty('--py', '0')
    el.style.setProperty('--sl-x', '50%')
    el.style.setProperty('--sl-y', '50%')
    if (magnet.current) magnet.current.style.transform = ''
  }

  return (
    <div
      ref={root}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`ai-gate absolute inset-0 z-20 grid place-items-center overflow-clip bg-[#0B0B0F] ${leaving ? 'ai-gate--out pointer-events-none' : ''}`}
      style={{ '--px': 0, '--py': 0, '--sl-x': '50%', '--sl-y': '50%' } as CSSProperties}
    >
      {/* Background: cursor-aimed speed lines, halftone, a red glow that breathes */}
      <div aria-hidden="true" className="ai-gate__lines anime-speedlines ai-speed absolute inset-0" />
      <div aria-hidden="true" className="anime-halftone absolute inset-0" />
      <div aria-hidden="true" className="ai-breathe absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FF2D3D]/20 blur-[90px]" />

      {/* Teaser: the hero's silhouette waiting behind the title */}
      <div aria-hidden="true" className="ai-gate__hero anime-portrait absolute bottom-0 left-1/2 aspect-[1122/1076] h-[72svh] opacity-[0.22]">
        <div className="absolute left-1/2 top-[28%] aspect-square w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F4EBDD]/70 shadow-[0_0_120px_40px_rgb(255_45_61/0.5)]" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/intro/rinshad.webp" alt="" className="relative h-full w-full" />
        <span className="anime-portrait__tint" />
      </div>
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,#0B0B0F_75%)]" />

      {/* Lightning flickers */}
      <svg aria-hidden="true" viewBox="0 0 48 120" className="anime-bolt absolute left-[12%] top-[22%] h-[26svh]" style={{ animationDelay: '0.4s' }}>
        <path d={BOLT} fill="#FF2D3D" />
      </svg>
      <svg aria-hidden="true" viewBox="0 0 48 120" className="anime-bolt absolute right-[10%] top-[48%] h-[20svh] -scale-x-100" style={{ animationDelay: '1.7s' }}>
        <path d={BOLT} fill="#FF2D3D" />
      </svg>

      {/* Foreground */}
      <div className="ai-gate__front relative flex flex-col items-center px-6 pt-[var(--nav-h)] text-center">
        <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.35em] text-[#FF2D3D]">
          <span className="anime-onair h-2 w-2 rounded-full bg-[#FF2D3D]" />
          第零話 · Episode 00
        </p>
        <h1 className="ai-gate__title mt-4 font-display text-[clamp(3rem,11vw,8.5rem)] font-bold uppercase leading-[0.85] tracking-[-0.04em] text-white [text-shadow:5px_5px_0_#FF2D3D]">
          The <span className="anime-outline [text-shadow:none]">Opening</span>
        </h1>

        {/* Play: shockwaves, orbiting text, magnetic pull */}
        <div className="relative mt-10 grid h-60 w-60 place-items-center sm:h-72 sm:w-72">
          <span aria-hidden="true" className="ai-wave absolute h-28 w-28 rounded-full border-2 border-[#FF2D3D]" />
          <span aria-hidden="true" className="ai-wave absolute h-28 w-28 rounded-full border-2 border-[#FF2D3D]" style={{ animationDelay: '0.8s' }} />
          <span aria-hidden="true" className="ai-wave absolute h-28 w-28 rounded-full border-2 border-[#FF2D3D]" style={{ animationDelay: '1.6s' }} />
          <svg aria-hidden="true" viewBox="0 0 200 200" className="ai-orbit absolute inset-0 h-full w-full">
            <defs>
              <path id="ai-orbit-path" d="M100 100 m-82 0 a82 82 0 1 1 164 0 a82 82 0 1 1 -164 0" />
            </defs>
            <circle cx="100" cy="100" r="94" fill="none" stroke="rgb(255 255 255 / 0.12)" strokeDasharray="2 6" />
            <text className="fill-white/70 font-mono text-[9.5px] font-bold uppercase tracking-[0.2em]">
              <textPath href="#ai-orbit-path">{ORBIT}</textPath>
            </text>
          </svg>
          <div ref={magnet} className="relative transition-transform duration-300 ease-out">
            <button
              type="button"
              onClick={onPlay}
              className="ai-play group relative grid h-28 w-28 place-items-center rounded-full bg-[#FF2D3D] text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white"
              aria-label="Play the anime opening"
            >
              <span aria-hidden="true" className="absolute inset-2 rounded-full border-2 border-white/30 transition-transform duration-500 group-hover:scale-90" />
              <Play size={40} className="relative translate-x-1 fill-white transition-transform duration-300 group-hover:scale-110" />
            </button>
          </div>
        </div>

        <p className="ai-blink mt-2 font-mono text-xs font-bold uppercase tracking-[0.3em] text-white">
          ▶ Press play <span className="hidden text-white/50 sm:inline">or hit space</span>
        </p>
        <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.25em] text-white/45">Sound on · 20 seconds · Original score</p>

        {/* "Coming up" teaser chips */}
        <ul className="mt-8 flex flex-wrap justify-center gap-2" aria-label="Coming up in this episode">
          {TEASERS.map((t, i) => (
            <li
              key={t.label}
              className="ai-teaser anime-chip flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.15em]"
              style={{ animationDelay: `${0.3 + i * 0.12}s` }}
            >
              <span className="font-display text-sm font-bold text-[#FF2D3D]">{t.kanji}</span>
              {t.label}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
