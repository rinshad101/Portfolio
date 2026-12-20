import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { Reveal } from '@/components/animations/Reveal'
import { Chip, Frame, Pill, ProSection, SectionHead } from '@/components/pro/ProUI'
import { DesignDevSwap, DevModeToggle } from '@/components/pro/DevMode'
import { ProjectVisual } from '@/components/ui/ProjectVisual'
import { PRO_PATH } from '@/data/profile'
import { projects } from '@/data/projects'
import { cn } from '@/lib/utils'
import { TechLabel } from '@/components/ui/TechIcon'

/* Projects laid out like frames on a design canvas: each has a frame name above it,
   a mockup, and a link to its case study on the professional side. */
export function ProWork() {
  return (
    <ProSection id="work" labelledBy="work-title" className="border-t border-fg/10">
      <SectionHead
        id="work-title"
        no="02"
        layer="Selected work"
        before="Things I've"
        mark="built"
        intro="Backend-heavy projects: service boundaries, secure APIs and the interfaces on top. Open any frame for the full case study, or switch to Dev to see the code behind it."
        aside={<DevModeToggle />}
      />

      <ul className="mt-16 grid gap-x-8 gap-y-16 md:grid-cols-2">
        {projects.map((p, i) => {
          const featured = i === 0
          return (
            <Reveal as="li" key={p.slug} delay={(i % 2) * 0.06} className={cn(featured && 'md:col-span-2')}>
              <p className="mb-8 flex items-center justify-between gap-3 font-mono text-[11px] text-fg/50">
                <span className="truncate">
                  <span aria-hidden="true">#</span> Frame {String(i + 1).padStart(2, '0')} — {p.slug}
                </span>
                <span className="shrink-0">{p.year}</span>
              </p>
              <Frame
                label={
                  p.dev ? (
                    <>
                      <span className="pro-view-design-inline">{p.category}</span>
                      <span className="pro-view-dev-inline">&lt;/&gt; {p.dev.codeFile}</span>
                    </>
                  ) : (
                    p.category
                  )
                }
                className="group"
              >
                {/* The title link stretches over the whole card; the dev panel sits above it so its tabs stay clickable. */}
                <article
                  className={cn(
                    'relative grid overflow-hidden rounded-2xl border border-fg/10 bg-(--pro-card) transition-shadow duration-500 hover:shadow-[0_40px_80px_-40px_rgb(var(--shadow-rgb)/0.5)]',
                    featured && 'lg:grid-cols-[1.1fr_0.9fr]',
                  )}
                >
                  <div className={cn('relative aspect-[16/10] border-b border-fg/10 bg-(--pro-sunk) p-5 sm:p-7', featured && 'lg:aspect-auto lg:min-h-[24rem] lg:border-b-0 lg:border-r')}>
                    <div aria-hidden="true" className="pro-grid absolute inset-0 opacity-60" />
                    <DesignDevSwap
                      dev={p.dev}
                      design={
                        <div className="relative h-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]">
                          <ProjectVisual kind={p.visual} />
                        </div>
                      }
                    />
                  </div>
                  <div className="flex flex-col p-6 sm:p-8">
                    <h3 className={cn('font-display font-bold leading-[1.02] tracking-[-0.035em]', featured ? 'text-3xl sm:text-4xl xl:text-5xl' : 'text-2xl sm:text-3xl')}>
                      <Link href={`${PRO_PATH}/projects/${p.slug}`} className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-[var(--accent)]">
                        {p.title}
                      </Link>
                    </h3>
                    <p className="mt-4 text-sm leading-relaxed text-fg-2 sm:text-base">{p.summary}</p>
                    {featured && p.challenges.length > 0 && (
                      <ul className="mt-6 space-y-2 text-sm text-fg-2">
                        {p.challenges.slice(0, 3).map((c) => (
                          <li key={c} className="flex gap-3">
                            <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                            {c}
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="mt-6 flex flex-wrap gap-1.5">
                      {p.stack.slice(0, featured ? 7 : 4).map((s) => (
                        <Pill key={s} className="border-fg/25 px-2.5 py-0.5 text-[11px]">
                          <TechLabel name={s} />
                        </Pill>
                      ))}
                    </div>
                    <span className="mt-auto inline-flex items-center gap-2 pt-8 text-sm font-semibold">
                      Read the case study
                      <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                    {p.placeholder && <Chip className="mt-4 self-start bg-fg/70">Placeholder content</Chip>}
                  </div>
                </article>
              </Frame>
            </Reveal>
          )
        })}
      </ul>
    </ProSection>
  )
}
