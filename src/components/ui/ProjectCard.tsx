import { ArrowUpRight, ExternalLink } from 'lucide-react'
import Link from 'next/link'
import { KANJI_NUM } from '@/components/ui/Anime'
import { GitHubIcon } from '@/components/ui/BrandIcons'
import { ProjectVisual } from '@/components/ui/ProjectVisual'
import { cn, pad } from '@/lib/utils'
import type { Project } from '@/types'
import { TechLabel } from '@/components/ui/TechIcon'

interface ProjectCardProps {
  project: Project
  index: number
  featured?: boolean
}

/** A "mission file" manga panel: kanji number, art window with speed lines, briefing and loadout. */
export function ProjectCard({ project, index, featured = false }: ProjectCardProps) {
  const caseStudy = `/projects/${project.slug}`

  return (
    <article className={cn('anime-mission group relative flex h-full flex-col overflow-hidden', featured && 'lg:grid lg:grid-cols-[1fr_1.05fr]')}>
      {/* Art window */}
      <Link
        href={caseStudy}
        data-cursor="view"
        tabIndex={-1}
        aria-hidden="true"
        className={cn(
          'anime-mission__visual relative z-10 block overflow-hidden border-b border-white/10 p-5 sm:p-7',
          featured ? 'aspect-[16/11] lg:order-2 lg:aspect-auto lg:min-h-[28rem] lg:border-b-0 lg:border-l' : 'aspect-[16/11]',
        )}
      >
        <div className="anime-speedlines anime-speedlines--panel absolute inset-0" />
        <div className="relative h-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1 group-hover:scale-[1.03]">
          <ProjectVisual kind={project.visual} />
        </div>
        <span className="absolute right-3 top-3 z-10 bg-[#FF2D3D] px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-white">
          Mission {pad(index + 1)}
        </span>
      </Link>

      {/* Briefing */}
      <div className="relative z-10 flex flex-1 flex-col p-6 pl-7 sm:p-8 sm:pl-9">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-[#FF2D3D]">{project.category}</p>
            <h3 className={cn('mt-3 font-display font-bold uppercase leading-[0.95] tracking-[-0.03em] text-[#F5F5F7]', featured ? 'text-[1.7rem] sm:text-4xl xl:text-5xl' : 'text-[1.4rem] sm:text-2xl xl:text-3xl')}>
              <Link href={caseStudy} className="after:absolute after:inset-0 focus-visible:outline-none">
                {project.title}
              </Link>
            </h3>
          </div>
          <span aria-hidden="true" className={cn('anime-kanji-num shrink-0 font-display font-bold', featured ? 'text-6xl sm:text-8xl' : 'text-5xl sm:text-6xl')}>
            {KANJI_NUM[index] ?? pad(index + 1)}
          </span>
        </div>

        {project.placeholder && (
          <span className="mt-3 w-fit -rotate-2 border border-dashed border-white/30 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-white/50">
            Placeholder
          </span>
        )}

        <p className="mt-4 text-sm leading-relaxed text-white/70 sm:text-base">{project.summary}</p>

        {featured && (
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="anime-box anime-box--quiet">
              <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.25em] text-[#FF2D3D]">試練 · Challenges</p>
              <ul className="space-y-1.5 text-sm text-white/75">
                {project.challenges.map((c) => (
                  <li key={c} className="flex gap-2">
                    <span className="text-[#FF2D3D]">›</span>
                    {c}
                  </li>
                ))}
              </ul>
            </div>
            <div className="anime-box anime-box--quiet">
              <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.25em] text-[#FF2D3D]">戦略 · Battle plan</p>
              <ul className="space-y-1.5 text-sm text-white/75">
                {project.architecture.map((c) => (
                  <li key={c} className="flex gap-2">
                    <span className="text-[#FF2D3D]">›</span>
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.25em] text-white/40">Loadout</p>
        <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Technology stack">
          {project.stack.map((s) => (
            <li key={s} className="anime-chip font-mono text-[11px]">
              <TechLabel name={s} tone="mono" />
            </li>
          ))}
        </ul>

        <div className="relative z-20 mt-auto flex flex-wrap items-center gap-2 pt-7">
          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#F5F5F7] transition-colors group-hover:text-[#FF2D3D]">
            Read the chapter
            <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
          <span className="flex-1" />
          {project.links.github && (
            <a
              href={project.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="grid h-10 w-10 place-items-center border border-white/15 text-white/70 transition-colors hover:border-[#FF2D3D] hover:text-white"
              aria-label={`${project.title} source code on GitHub`}
            >
              <GitHubIcon className="h-4 w-4" />
            </a>
          )}
          {project.links.demo && (
            <a
              href={project.links.demo}
              target="_blank"
              rel="noopener noreferrer"
              className="grid h-10 w-10 place-items-center border border-white/15 text-white/70 transition-colors hover:border-[#FF2D3D] hover:text-white"
              aria-label={`${project.title} live demo`}
            >
              <ExternalLink size={15} />
            </a>
          )}
        </div>
      </div>
    </article>
  )
}
