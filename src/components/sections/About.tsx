'use client'

import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Reveal } from '@/components/animations/Reveal'
import { ScrambleText } from '@/components/animations/ScrambleText'
import { profile } from '@/data/profile'
import { MOTION_OK, gsap, useGSAP } from '@/lib/animations'

const NAME = profile.name.toUpperCase()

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

/** Name with the same periodic RGB-split glitch as the intro. */
function GlitchName() {
  return (
    <span className="relative inline-block">
      {NAME}
      <span aria-hidden="true" className="name-glitch name-glitch--a">
        {NAME}
      </span>
      <span aria-hidden="true" className="name-glitch name-glitch--b">
        {NAME}
      </span>
    </span>
  )
}

export function About() {
  const root = useRef<HTMLElement>(null)

  // Name slides in from a slice-glitch on load.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ delay: 0.15, onComplete: () => gsap.set('[data-about="name"]', { clearProps: 'clipPath,transform' }) })
          .fromTo('[data-about="name"]', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.9, ease: 'steps(12)' })
          .fromTo('[data-about="name"]', { skewX: -12 }, { skewX: 0, duration: 0.5, ease: 'elastic.out(1, 0.4)' }, '-=0.35')
          .fromTo('[data-about="bar"]', { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: 'expo.out' }, '-=0.4')
      })
    },
    { scope: root },
  )

  return (
    <section
      ref={root}
      id="about"
      aria-labelledby="about-title"
      className="relative overflow-hidden pb-[clamp(4rem,9vw,8rem)] pt-[calc(var(--nav-h)+clamp(3rem,7vw,6rem))]"
    >
      {/* Faint scanlines + accent glow behind the name */}
      <div aria-hidden="true" className="scanlines pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem]" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-24 -z-10 h-[26rem] w-[40rem] rounded-full bg-accent/10 blur-[120px]" />

      <div className="container-x">
        {/* System header */}
        <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
          <p className="flex items-center gap-3">
            <span className="text-accent">01</span>
            <span className="h-px w-10 bg-line" />
            About
          </p>
          <p className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 animate-blink rounded-full bg-green" aria-hidden="true" />
            sys.profile // online
          </p>
        </div>

        {/* Glitch name */}
        <h1
          id="about-title"
          data-about="name"
          className="mt-8 font-display text-[clamp(3.2rem,0.6rem+11vw,11rem)] font-bold leading-[0.85] tracking-[-0.055em]"
        >
          <GlitchName />
          <span className="text-accent">.</span>
        </h1>
        <div data-about="bar" aria-hidden="true" className="mt-6 h-px origin-left bg-gradient-to-r from-accent via-accent-2/60 to-transparent" />

        {/* Readout strip */}
        <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 font-mono text-[11px] uppercase tracking-[0.16em] sm:text-xs lg:grid-cols-4">
          <div>
            <dt className="text-muted">Role</dt>
            <dd className="mt-1 text-fg">
              <ScrambleText text={profile.role} />
            </dd>
          </div>
          <div>
            <dt className="text-muted">Based in</dt>
            <dd className="mt-1 text-fg">
              <ScrambleText text={profile.location} />
            </dd>
          </div>
          <div>
            <dt className="text-muted">Local time</dt>
            <dd className="mt-1 text-fg">
              <LocalTime /> IST
            </dd>
          </div>
          <div>
            <dt className="text-muted">Status</dt>
            <dd className="mt-1 flex items-center gap-2 text-green">
              <span className="h-1.5 w-1.5 rounded-full bg-green" aria-hidden="true" />
              <ScrambleText text={profile.availability.label} />
            </dd>
          </div>
        </dl>

        {/* Story + principles */}
        <div className="mt-16 grid gap-12 lg:mt-20 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
          <div className="space-y-5 text-base leading-relaxed text-fg-2 sm:text-lg">
            {profile.bio.map((p, i) => (
              <Reveal key={i} delay={i * 0.08} y={20}>
                <p className={i === 0 ? 'font-display text-2xl leading-snug tracking-tight text-fg sm:text-3xl' : ''}>{p}</p>
              </Reveal>
            ))}
          </div>

          <ol className="border-t border-line">
            {profile.cards.map((card, i) => (
              <motion.li
                key={card.title}
                initial={{ opacity: 0, x: 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-10%' }}
                transition={{ duration: 0.6, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="group relative border-b border-line py-6"
              >
                <span aria-hidden="true" className="absolute inset-y-0 left-0 w-0.5 origin-top scale-y-0 bg-accent transition-transform duration-500 group-hover:scale-y-100" />
                <div className="flex items-baseline gap-4 pl-4 transition-transform duration-500 group-hover:translate-x-2">
                  <span className="font-mono text-xs text-accent">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h2 className="hover-glitch font-mono text-sm font-medium uppercase tracking-[0.18em] text-fg">
                      <ScrambleText text={card.title} duration={500} />
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-fg-2 sm:text-[15px]">{card.body}</p>
                  </div>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
