import { Reveal } from '@/components/animations/Reveal'
import { Frame, Pill, ProSection, SectionHead } from '@/components/pro/ProUI'
import { BentoVisual } from '@/components/ui/BentoVisuals'
import { skills } from '@/data/skills'
import { cn } from '@/lib/utils'
import { TechLabel } from '@/components/ui/TechIcon'

/* Skills as a component library: each group is a "component" with its variants (the tools). */
export function ProSkills() {
  return (
    <ProSection id="skills" labelledBy="skills-title" grid className="border-t border-fg/10">
      <SectionHead
        id="skills-title"
        no="03"
        layer="Toolkit"
        before="What I"
        mark="work with"
        intro="A backend core with enough frontend and tooling to ship a feature from schema to screen."
      />

      <ul className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {skills.map((g, i) => (
          <Reveal as="li" key={g.id} delay={(i % 3) * 0.06} className={cn(i === 0 && 'lg:col-span-2')}>
            <Frame label={`◇ ${g.title}`} className="h-full">
              <div className={cn('grid h-full overflow-hidden rounded-2xl border border-fg/10 bg-(--pro-card)', i === 0 && 'lg:grid-cols-[1fr_0.9fr]')}>
                <div className="flex flex-col p-6 sm:p-7">
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-fg/45">
                    Component · {String(i + 1).padStart(2, '0')}
                  </p>
                  <h3 className="mt-3 font-display text-2xl font-bold tracking-[-0.03em]">{g.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-fg-2">{g.blurb}</p>
                  <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.25em] text-fg/45">Variants</p>
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {g.items.map((s) => (
                      <li key={s}>
                        <Pill className="border-fg/30 transition-colors duration-200 hover:border-accent hover:bg-accent hover:text-white">
                          <TechLabel name={s} />
                        </Pill>
                      </li>
                    ))}
                  </ul>
                </div>
                {i === 0 && (
                  <div aria-hidden="true" className="relative hidden min-h-56 border-l border-fg/10 bg-(--pro-sunk) p-5 lg:block">
                    <BentoVisual kind={g.visual} />
                  </div>
                )}
              </div>
            </Frame>
          </Reveal>
        ))}
      </ul>
    </ProSection>
  )
}
