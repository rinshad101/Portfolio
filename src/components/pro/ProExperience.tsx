import { Reveal } from '@/components/animations/Reveal'
import { Chip, Pill, ProSection, SectionHead } from '@/components/pro/ProUI'
import { experience } from '@/data/experience'
import { TechLabel } from '@/components/ui/TechIcon'

/* A version history: each role is a release on a vertical line, newest first. */
export function ProExperience() {
  return (
    <ProSection id="experience" labelledBy="experience-title" className="border-t border-fg/10">
      <SectionHead id="experience-title" no="04" layer="Experience" before="Where I've" mark="worked" intro="Roles, what I owned there and the tools I used." />

      <ol className="relative mt-16 border-l-2 border-fg/15 pl-8 sm:pl-12">
        {experience.map((e, i) => {
          const current = /present/i.test(e.period)
          const version = `v${experience.length - i}.0`
          return (
            <Reveal as="li" key={e.id} className="relative pb-16 last:pb-0">
              <span
                aria-hidden="true"
                className={`absolute -left-[calc(2rem+7px)] top-1 h-3 w-3 rounded-full border-2 border-fg sm:-left-[calc(3rem+7px)] ${current ? 'bg-accent' : 'bg-bg'}`}
              />
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border-2 border-fg px-3 py-0.5 font-mono text-xs font-bold">{version}</span>
                <span className="font-mono text-xs uppercase tracking-[0.18em] text-fg/55">{e.period}</span>
                {current && <Chip>● Current</Chip>}
              </div>
              <div className="mt-5 grid gap-8 lg:grid-cols-[1fr_1.1fr]">
                <div>
                  <h3 className="font-display text-3xl font-bold tracking-[-0.035em] sm:text-4xl">{e.role}</h3>
                  <p className="mt-2 text-base font-medium text-fg">
                    {e.organization}
                    <span className="text-fg/45"> · {e.location}</span>
                  </p>
                  <p className="mt-4 max-w-md text-sm leading-relaxed text-fg-2 sm:text-base">{e.summary}</p>
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {e.stack.map((s) => (
                      <Pill key={s} className="border-fg/25 px-2.5 py-0.5 text-[11px]">
                        <TechLabel name={s} />
                      </Pill>
                    ))}
                  </div>
                </div>
                {(e.responsibilities.length > 0 || e.contributions.length > 0) && (
                  <div className="rounded-xl border border-fg/10 bg-(--pro-card) p-6">
                    {e.responsibilities.length > 0 && (
                      <>
                        <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-fg/45">Changelog</p>
                        <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-fg-2">
                          {e.responsibilities.map((r) => (
                            <li key={r} className="flex gap-3">
                              <span aria-hidden="true" className="mt-0.5 font-mono text-accent">+</span>
                              {r}
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                    {e.contributions.length > 0 && (
                      <>
                        <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.25em] text-fg/45">Highlights</p>
                        <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-fg-2">
                          {e.contributions.map((c) => (
                            <li key={c} className="flex gap-3">
                              <span aria-hidden="true" className="mt-0.5 font-mono text-accent">★</span>
                              {c}
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                  </div>
                )}
              </div>
            </Reveal>
          )
        })}
      </ol>
    </ProSection>
  )
}
