'use client'

import { useRef, useState } from 'react'
import { R_PATH } from '@/components/ui/GlitchLogo'
import { profile } from '@/data/profile'
import { gsap, INTRO_KEY, useGSAP } from '@/lib/animations'
import { useAppDispatch } from '@/store/hooks'
import { introComplete } from '@/store/uiSlice'

/* Same stage palette as the intro's boot screen, so the hand-off is seamless. */
const BG = '#0B0B0F'
const ACCENT = 'var(--accent, #8B5CF6)'

/** What the loader actually waits for, in order, with the label shown while it's pending. */
const TASKS: { label: string; run: () => Promise<unknown> }[] = [
  { label: 'fonts', run: () => document.fonts?.ready ?? Promise.resolve() },
  {
    label: 'portrait',
    run: () => {
      const img = new Image()
      img.src = '/intro/rinshad.webp'
      return img.decode().catch(() => undefined)
    },
  },
  {
    label: 'assets',
    run: () =>
      document.readyState === 'complete' ? Promise.resolve() : new Promise((r) => window.addEventListener('load', () => r(undefined), { once: true })),
  },
]

/** Never shorter than this (so it reads as intentional), never longer than SAFETY (so it can't block the page). */
const MIN_MS = 1300
const SAFETY_MS = 6000

/**
 * Loading screen: the Glitch R is pen-drawn in a selection frame as real assets load (fonts, portrait, page),
 * then fills, glitches once and dissolves into the intro. Plays once per session, never for reduced motion.
 * The page underneath is fully rendered and accessible the whole time.
 */
export function Preloader() {
  const dispatch = useAppDispatch()
  const root = useRef<HTMLDivElement>(null)
  const count = useRef<HTMLSpanElement>(null)
  const [status, setStatus] = useState(TASKS[0]!.label)
  const [done, setDone] = useState(false)

  useGSAP(
    () => {
      const html = document.documentElement
      if (html.dataset.intro === 'skip') {
        dispatch(introComplete())
        setDone(true)
        return
      }

      // Mark as played up front so a reload mid-load never replays it.
      try {
        sessionStorage.setItem(INTRO_KEY, '1')
      } catch {
        /* ignore */
      }
      document.body.style.overflow = 'hidden'

      const q = (sel: string) => root.current!.querySelectorAll(`[data-pl="${sel}"]`)
      const start = performance.now()
      let finished = 0
      let shown = 0
      let exiting = false

      // Run the tasks in parallel; the status shows the first one still pending.
      const pending = new Set(TASKS.map((t) => t.label))
      TASKS.forEach((t) =>
        t
          .run()
          .catch(() => undefined)
          .then(() => {
            finished++
            pending.delete(t.label)
            setStatus(pending.values().next().value ?? 'ready')
          }),
      )

      gsap.set(q('stroke'), { strokeDashoffset: 1 })
      gsap.fromTo(q('fade'), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.05, ease: 'power2.out' })

      const exit = () => {
        exiting = true
        gsap.ticker.remove(tick)
        setStatus('ready')
        gsap
          .timeline({
            onComplete: () => {
              html.dataset.intro = 'done'
              setDone(true)
            },
          })
          // The R fills and glitches once…
          .to(q('fill'), { opacity: 1, duration: 0.25, ease: 'power2.out' })
          .to(q('stroke'), { opacity: 0, duration: 0.25 }, '<')
          .fromTo(q('handle'), { scale: 0 }, { scale: 1, duration: 0.3, stagger: 0.03, ease: 'back.out(3)' }, '<')
          .set(q('logo'), { x: -6, skewX: 12 }, '+=0.12')
          .set(q('ghost'), { opacity: 1 }, '<')
          .set(q('logo'), { x: 4, skewX: -8 }, '+=0.05')
          .set(q('logo'), { x: 0, skewX: 0 }, '+=0.05')
          .set(q('ghost'), { opacity: 0 }, '<')
          // …then everything dissolves into the intro's dark boot screen.
          .call(
            () => {
              document.body.style.overflow = ''
              dispatch(introComplete())
            },
            undefined,
            '+=0.25',
          )
          .to(q('ui'), { opacity: 0, scale: 0.96, duration: 0.35, ease: 'power2.in' }, '<')
          .to(root.current, { autoAlpha: 0, duration: 0.3, ease: 'none' }, '>-0.05')
      }

      // Progress eases toward the share of finished tasks, but never runs ahead of the minimum duration.
      const tick = () => {
        const elapsed = performance.now() - start
        const target = Math.min((finished / TASKS.length) * 100, (elapsed / MIN_MS) * 100)
        shown += (target - shown) * 0.12
        if (target - shown < 0.4) shown = target
        const p = Math.floor(shown)
        if (count.current) count.current.textContent = String(p).padStart(3, '0')
        gsap.set(q('stroke'), { strokeDashoffset: 1 - shown / 100 })
        gsap.set(q('bar'), { scaleX: shown / 100 })
        if (shown >= 100 && !exiting) exit()
      }
      gsap.ticker.add(tick)

      // Never hold the page hostage: finish anyway if a task stalls.
      const safety = window.setTimeout(() => {
        finished = TASKS.length
      }, SAFETY_MS)

      return () => {
        window.clearTimeout(safety)
        gsap.ticker.remove(tick)
        document.body.style.overflow = ''
      }
    },
    { scope: root },
  )

  if (done) return null

  const corner = 'absolute font-mono text-[10px] uppercase tracking-[0.25em] text-white/45 sm:text-[11px]'

  return (
    <div ref={root} className="preloader" style={{ background: BG }} aria-hidden="true">
      <div data-pl="ui" className="absolute inset-0">
        {/* Corner labels, like the intro's chrome */}
        <span data-pl="fade" className={`${corner} left-5 top-5 sm:left-8 sm:top-7`}>
          {profile.name}®
        </span>
        <span data-pl="fade" className={`${corner} right-5 top-5 hidden sm:right-8 sm:top-7 sm:block`}>
          Java Full Stack Developer
        </span>
        <span data-pl="fade" className={`${corner} bottom-5 left-5 sm:bottom-7 sm:left-8`}>
          <span style={{ color: ACCENT }}>&gt;</span> loading {status}
          <span className="animate-blink ml-1 inline-block h-[1em] w-[0.5em] translate-y-[0.15em] bg-white/50" />
        </span>
        <span data-pl="fade" className={`${corner} bottom-5 right-5 sm:bottom-7 sm:right-8`}>
          Portfolio &apos;26
        </span>

        {/* The mark, pen-drawn inside a selection frame */}
        <div className="absolute inset-0 grid place-items-center">
          <div className="flex flex-col items-center">
            <div data-pl="fade" className="relative p-5 sm:p-6">
              <span className="absolute inset-0 border" style={{ borderColor: ACCENT }} />
              {[
                [0, 0],
                [100, 0],
                [0, 100],
                [100, 100],
              ].map(([x, y]) => (
                <span
                  key={`${x}-${y}`}
                  data-pl="handle"
                  className="absolute h-2 w-2 border bg-[#0B0B0F]"
                  style={{ left: `${x}%`, top: `${y}%`, translate: '-50% -50%', borderColor: ACCENT }}
                />
              ))}
              <svg data-pl="logo" viewBox="0 0 100 100" className="h-16 w-16 overflow-visible sm:h-20 sm:w-20">
                <path data-pl="ghost" d={R_PATH} fillRule="evenodd" fill="var(--color-cyan, #67E8F9)" opacity={0} transform="translate(-6 0)" />
                <path data-pl="ghost" d={R_PATH} fillRule="evenodd" fill={ACCENT} opacity={0} transform="translate(6 0)" />
                <path data-pl="fill" d={R_PATH} fillRule="evenodd" fill="#F5F7FF" opacity={0} />
                <path
                  data-pl="stroke"
                  d={R_PATH}
                  fill="none"
                  stroke="#F5F7FF"
                  strokeWidth={1.6}
                  strokeLinejoin="round"
                  pathLength={1}
                  strokeDasharray="1 1"
                  strokeDashoffset={1}
                />
              </svg>
              <span
                className="absolute -top-6 left-0 rounded-[4px] px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none text-white"
                style={{ background: ACCENT }}
              >
                Pen · P
              </span>
            </div>

            {/* Counter + progress line */}
            <div data-pl="fade" className="mt-10 flex w-44 items-center gap-3 font-mono text-[11px] text-white/60">
              <span className="relative h-px flex-1 bg-white/15">
                <span data-pl="bar" className="absolute inset-0 origin-left" style={{ background: ACCENT, transform: 'scaleX(0)' }} />
              </span>
              <span className="tabular-nums text-white">
                <span ref={count}>000</span>%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
