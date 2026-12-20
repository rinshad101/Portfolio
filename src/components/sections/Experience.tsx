'use client'

import { useRef } from 'react'
import { Reveal } from '@/components/animations/Reveal'
import { AnimeBackdrop, AnimeHeading, AnimeTape, Narration } from '@/components/ui/Anime'
import { TechLabel } from '@/components/ui/TechIcon'
import { experience } from '@/data/experience'
import { MOTION_OK, gsap, useGSAP } from '@/lib/animations'

const KANJI_DIGITS = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十']

export function Experience() {
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          '[data-timeline-fill]',
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: { trigger: track.current, start: 'top 65%', end: 'bottom 65%', scrub: 0.6 },
          },
        )
        gsap.utils.toArray<HTMLElement>('[data-timeline-dot]').forEach((dot) => {
          gsap.fromTo(
            dot,
            { scale: 0.3, opacity: 0.3 },
            {
              scale: 1,
              opacity: 1,
              duration: 0.45,
              ease: 'back.out(3)',
              scrollTrigger: { trigger: dot, start: 'top 65%', toggleActions: 'play none none reverse' },
            },
          )
        })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="experience" aria-labelledby="experience-title" className="anime-scope relative isolate overflow-clip">
      <AnimeTape words={['Story arcs', '物語', 'Experience', 'ストーリー']} />
      <div className="relative pb-[clamp(5rem,10vw,9rem)] pt-[clamp(4rem,8vw,7rem)]">
        <AnimeBackdrop kanji="物語" focus="70% 50%" />
        <div className="container-x">
          <AnimeHeading
            id="experience-title"
            no="04"
            label="Experience"
            episode="第四話 Episode 04 — Story arcs"
            aside={
              <Reveal delay={0.15}>
                <Narration>Every hero has an origin. Here are the arcs so far, newest first.</Narration>
              </Reveal>
            }
          >
            The Story <br />
            <span className="anime-outline [text-shadow:none]">So Far.</span>
          </AnimeHeading>

          <div ref={track} className="relative mt-16 lg:mt-24">
            {/* Track + animated fill */}
            <div aria-hidden="true" className="absolute bottom-0 left-[15px] top-0 w-[3px] bg-white/10 md:left-[calc(12rem+15px)]">
              <div data-timeline-fill className="h-full w-full origin-top bg-gradient-to-b from-[#FF2D3D] via-[#FF2D3D] to-[#7f1d1d] shadow-[0_0_14px_#FF2D3D]" />
            </div>

            <ol className="space-y-14 md:space-y-20">
              {experience.map((item, i) => {
                const ep = experience.length - i
                const live = /present/i.test(item.period)
                return (
                  <li key={item.id} className="relative grid grid-cols-1 gap-4 pl-14 md:grid-cols-[12rem_1fr] md:gap-14 md:pl-0">
                    {/* Episode marker on the track */}
                    <span
                      data-timeline-dot
                      aria-hidden="true"
                      className="anime-ep-marker absolute left-0 top-1 grid h-8 w-8 place-items-center md:left-[12rem]"
                    >
                      <span className="font-mono text-[11px] font-bold text-white">{String(ep).padStart(2, '0')}</span>
                    </span>

                    {/* Episode number + period */}
                    <div className="md:pt-1 md:text-right">
                      <p className="font-display text-sm font-bold tracking-[0.2em] text-[#FF2D3D]">
                        第{KANJI_DIGITS[ep] ?? ep}話 <span className="font-mono text-[11px] text-white/50">EP. {String(ep).padStart(2, '0')}</span>
                      </p>
                      <p className="mt-2 font-mono text-sm text-white/85">{item.period}</p>
                      <p className="mt-1 font-mono text-xs text-white/45">{item.location}</p>
                    </div>

                    <Reveal>
                      <article className="relative border border-white/10 bg-gradient-to-br from-[#FF2D3D]/10 via-black/70 to-black/80 p-6 sm:p-8">
                        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[3px] bg-[#FF2D3D]" />
                        <div className="flex flex-wrap items-center gap-3">
                          {live && (
                            <span className="inline-flex items-center gap-2 bg-[#FF2D3D] px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-white">
                              <span className="anime-onair h-1.5 w-1.5 rounded-full bg-white" />
                              Now airing
                            </span>
                          )}
                          {item.placeholder && (
                            <span className="border border-dashed border-white/30 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-white/50">
                              Placeholder
                            </span>
                          )}
                        </div>
                        <h3 className="mt-4 font-display text-2xl font-bold uppercase leading-tight tracking-[-0.02em] text-[#F5F5F7] sm:text-3xl">{item.role}</h3>
                        <p className="mt-1 font-mono text-sm text-[#FF8A93]">@ {item.organization}</p>

                        <p className="anime-box anime-box--quiet mt-5 text-sm leading-relaxed text-white/80">{item.summary}</p>

                        {item.responsibilities.length > 0 && (
                          <>
                            <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.25em] text-[#FF2D3D]">任務 · Quests cleared</p>
                            <ul className="mt-2 space-y-1.5 text-sm text-white/75">
                              {item.responsibilities.map((r) => (
                                <li key={r} className="flex gap-2">
                                  <span className="text-[#FF2D3D]">›</span>
                                  {r}
                                </li>
                              ))}
                            </ul>
                          </>
                        )}

                        {item.contributions.length > 0 && (
                          <>
                            <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.25em] text-[#FF2D3D]">戦果 · Highlights</p>
                            <ul className="mt-2 space-y-1.5 text-sm text-white/75">
                              {item.contributions.map((c) => (
                                <li key={c} className="flex gap-2">
                                  <span className="text-green">✓</span>
                                  {c}
                                </li>
                              ))}
                            </ul>
                          </>
                        )}

                        {item.stack.length > 0 && (
                          <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Technologies">
                            {item.stack.map((s) => (
                              <li key={s} className="anime-chip font-mono text-[11px]">
                                <TechLabel name={s} tone="mono" />
                              </li>
                            ))}
                          </ul>
                        )}
                      </article>
                    </Reveal>
                  </li>
                )
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
