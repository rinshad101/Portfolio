import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Reveal } from '@/components/animations/Reveal'
import { AnimeBackdrop, AnimeTape, Brackets, KANJI_NUM } from '@/components/ui/Anime'
import { GitHubIcon } from '@/components/ui/BrandIcons'
import { ProjectVisual } from '@/components/ui/ProjectVisual'
import { profile, siteUrl } from '@/data/profile'
import { getProject, projects } from '@/data/projects'
import { TechLabel } from '@/components/ui/TechIcon'

export const dynamicParams = false

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: PageProps<'/projects/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) return {}
  const url = `/projects/${project.slug}`
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: url },
    openGraph: { type: 'article', url, title: `${project.title} — ${profile.name}`, description: project.summary },
    twitter: { card: 'summary_large_image', title: project.title, description: project.summary },
  }
}

const pad = (n: number) => String(n).padStart(2, '0')

/** One page of the chapter: kanji + English label on the left, content in a narration panel on the right. */
function Block({ index, kanji, title, children }: { index: number; kanji: string; title: string; children: React.ReactNode }) {
  return (
    <Reveal as="section" className="grid gap-5 py-8 md:grid-cols-[14rem_1fr] md:gap-10 md:py-10">
      <h2 className="flex items-center gap-4 md:flex-col md:items-start md:gap-2">
        <span aria-hidden="true" className="anime-kanji-num font-display text-5xl font-bold md:text-6xl">
          {kanji}
        </span>
        <span>
          <span className="block font-mono text-[10px] uppercase tracking-[0.25em] text-[#FF2D3D]">Page {pad(index)}</span>
          <span className="block font-display text-xl font-bold uppercase tracking-tight text-[#F5F5F7] sm:text-2xl">{title}</span>
        </span>
      </h2>
      <div className="relative border border-white/10 bg-gradient-to-br from-[#FF2D3D]/10 via-black/70 to-black/80 p-6 text-base leading-relaxed text-white/80 sm:p-8 sm:text-lg">
        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[3px] bg-[#FF2D3D]" />
        {children}
      </div>
    </Reveal>
  )
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((it) => (
        <li key={it} className="flex gap-3">
          <span className="text-[#FF2D3D]" aria-hidden="true">
            ›
          </span>
          {it}
        </li>
      ))}
    </ul>
  )
}

export default async function ProjectPage({ params }: PageProps<'/projects/[slug]'>) {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) notFound()

  const idx = projects.findIndex((p) => p.slug === project.slug)
  const nextIdx = (idx + 1) % projects.length
  const next = projects[nextIdx]

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    description: project.summary,
    url: `${siteUrl}/projects/${project.slug}`,
    author: { '@type': 'Person', name: profile.name },
    keywords: project.stack.join(', '),
  }

  return (
    <article className="anime-scope relative isolate overflow-clip pt-[calc(var(--nav-h)+2rem)] sm:pt-[calc(var(--nav-h)+3rem)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <AnimeBackdrop kanji="任務" focus="70% 20%" />

      <div className="container-x">
        <Link href="/work#work" className="group inline-flex min-h-11 items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-white/60 hover:text-white">
          <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-1" />
          Back to mission board
        </Link>

        <header className="mt-8 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="max-w-4xl">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#FF2D3D]">
              Mission {pad(idx + 1)} — {project.category}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-white/50">
              <span>Year {project.year}</span>
              {project.placeholder && (
                <span className="-rotate-2 border border-dashed border-white/30 px-2 py-0.5 text-[10px] tracking-wider">Placeholder case study</span>
              )}
            </div>
            <h1 className="mt-6 font-display text-[clamp(2.4rem,1rem+5.5vw,6rem)] font-bold uppercase leading-[0.9] tracking-[-0.04em] text-[#F5F5F7] [text-shadow:4px_4px_0_#FF2D3D]">
              {project.title}
            </h1>
            <p className="anime-box mt-8 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">{project.summary}</p>

            <div className="mt-8 flex flex-wrap gap-3">
              {project.links.github && (
                <a
                  href={project.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 border border-white/20 bg-black px-5 font-mono text-xs uppercase tracking-[0.15em] text-white hover:border-[#FF2D3D]"
                >
                  <GitHubIcon className="h-4 w-4 text-[#FF2D3D]" /> Source code
                </a>
              )}
              {project.links.demo && (
                <a
                  href={project.links.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 bg-[#FF2D3D] px-5 font-mono text-xs font-bold uppercase tracking-[0.15em] text-white [clip-path:polygon(10px_0,100%_0,calc(100%-10px)_100%,0_100%)]"
                >
                  <ExternalLink size={15} /> Live demo
                </a>
              )}
            </div>
          </div>
          <span aria-hidden="true" className="anime-kanji-num hidden font-display text-[12rem] font-bold lg:block">
            {KANJI_NUM[idx] ?? ''}
          </span>
        </header>

        <Reveal y={40} className="relative mt-14 border-2 border-white/80 shadow-[8px_8px_0_#FF2D3D]">
          <div className="anime-mission__visual relative aspect-[16/10] overflow-hidden p-5 sm:aspect-[16/8] sm:p-10">
            <div aria-hidden="true" className="anime-speedlines anime-speedlines--panel absolute inset-0" />
            <div className="relative h-full">
              <ProjectVisual kind={project.visual} />
            </div>
          </div>
        </Reveal>
      </div>

      <div className="mt-16">
        <AnimeTape words={['Chapter', '章', project.category, 'ミッション']} />
      </div>

      <div className="container-x">
        <div className="mx-auto mt-10 max-w-5xl">
          <Block index={1} kanji="問" title="The problem">
            <p>{project.problem}</p>
          </Block>
          <Block index={2} kanji="解" title="The solution">
            <p>{project.solution}</p>
          </Block>
          <Block index={3} kanji="構" title="Battle plan">
            <Bullets items={project.architecture} />
          </Block>
          <Block index={4} kanji="装" title="Loadout">
            <ul className="flex flex-wrap gap-2">
              {project.stack.map((s) => (
                <li key={s} className="anime-chip font-mono text-sm">
                  <TechLabel name={s} tone="mono" />
                </li>
              ))}
            </ul>
          </Block>
          <Block index={5} kanji="道" title="Approach">
            <Bullets items={project.approach} />
          </Block>
          <Block index={6} kanji="試" title="Challenges">
            <Bullets items={project.challenges} />
          </Block>
          <Block index={7} kanji="果" title="Outcome">
            {project.outcomes.length > 0 ? (
              <Bullets items={project.outcomes} />
            ) : (
              <p className="font-mono text-sm text-white/50">Verified results will be added once available.</p>
            )}
          </Block>
        </div>

        {next && next.slug !== project.slug && (
          <Link
            href={`/projects/${next.slug}`}
            data-cursor="view"
            className="group relative mb-24 mt-12 flex flex-col gap-4 border border-white/10 bg-black/60 p-8 transition-colors hover:border-[#FF2D3D] sm:flex-row sm:items-center sm:justify-between sm:p-12"
          >
            <Brackets />
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#FF2D3D]">次回 · Next mission {pad(nextIdx + 1)}</span>
            <span className="flex items-center gap-4 font-display text-3xl font-bold uppercase tracking-tight text-[#F5F5F7] transition-colors group-hover:text-[#FF2D3D] sm:text-5xl">
              {next.title}
              <ArrowRight className="h-8 w-8 shrink-0 transition-transform duration-500 group-hover:translate-x-2" />
            </span>
          </Link>
        )}
      </div>
    </article>
  )
}
