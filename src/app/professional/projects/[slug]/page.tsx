import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Reveal } from '@/components/animations/Reveal'
import { DesignDevSwap, DevModeToggle } from '@/components/pro/DevMode'
import { Chip, Frame, Pill } from '@/components/pro/ProUI'
import { Squiggle } from '@/components/pro/Squiggle'
import { GitHubIcon } from '@/components/ui/BrandIcons'
import { ProjectVisual } from '@/components/ui/ProjectVisual'
import { PRO_PATH, profile, siteUrl } from '@/data/profile'
import { getProject, projects } from '@/data/projects'
import { TechLabel } from '@/components/ui/TechIcon'

export const dynamicParams = false

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: PageProps<'/professional/projects/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) return {}
  const url = `${PRO_PATH}/projects/${project.slug}`
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: url },
    openGraph: { type: 'article', url, title: `${project.title} — ${profile.name}`, description: project.summary },
    twitter: { card: 'summary_large_image', title: project.title, description: project.summary },
  }
}

const pad = (n: number) => String(n).padStart(2, '0')

/** One part of the case study: a numbered label on the left, the content on the right. */
function Block({ index, title, children }: { index: number; title: string; children: React.ReactNode }) {
  return (
    <Reveal as="section" className="grid gap-4 border-t border-fg/10 py-10 md:grid-cols-[14rem_1fr] md:gap-10 md:py-12">
      <h2 className="flex items-baseline gap-3 md:flex-col md:gap-2">
        <span className="font-mono text-xs text-accent">{pad(index)}</span>
        <span className="font-display text-2xl font-bold tracking-[-0.03em]">{title}</span>
      </h2>
      <div className="text-base leading-relaxed text-fg-2 sm:text-lg">{children}</div>
    </Reveal>
  )
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((it) => (
        <li key={it} className="flex gap-3">
          <span aria-hidden="true" className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
          {it}
        </li>
      ))}
    </ul>
  )
}

/* The professional side's case study: the same content as /projects/[slug], in the classic intro's light style. */
export default async function ProProjectPage({ params }: PageProps<'/professional/projects/[slug]'>) {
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
    url: `${siteUrl}${PRO_PATH}/projects/${project.slug}`,
    author: { '@type': 'Person', name: profile.name },
    keywords: project.stack.join(', '),
  }

  return (
    <article className="pro-scope relative isolate overflow-clip pt-[calc(var(--nav-h)+2rem)] sm:pt-[calc(var(--nav-h)+3rem)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <div aria-hidden="true" className="pro-grid absolute inset-x-0 top-0 -z-10 h-[52rem] opacity-70 [mask-image:linear-gradient(to_bottom,black_60%,transparent)]" />

      <div className="container-x">
        <Link href={`${PRO_PATH}#work`} className="group inline-flex min-h-11 items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-fg/55 hover:text-fg">
          <ArrowLeft size={14} className="transition-transform duration-300 group-hover:-translate-x-1" />
          Back to work
        </Link>

        <header className="mt-8 grid gap-10 pb-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <Reveal>
            <p className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.25em] text-fg/50">
              <span className="text-fg">Frame {pad(idx + 1)}</span> · {project.category} · {project.year}
              {project.placeholder && <Chip className="normal-case tracking-normal">Placeholder content</Chip>}
            </p>
            <h1 className="mt-6 font-display text-[clamp(2.6rem,1rem+5.5vw,5.8rem)] font-bold leading-[0.95] tracking-[-0.05em]">
              {project.title}
              <span className="text-accent">.</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-fg-2 sm:text-xl">{project.summary}</p>
            <div className="mt-7 flex flex-wrap gap-1.5">
              {project.stack.map((s) => (
                <Pill key={s} className="border-fg/25 px-2.5 py-0.5 text-[11px]">
                  <TechLabel name={s} />
                </Pill>
              ))}
            </div>
            {(project.links.github || project.links.demo) && (
              <div className="mt-8 flex flex-wrap gap-3">
                {project.links.github && (
                  <a href={project.links.github} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-fg px-5 text-sm font-medium text-bg">
                    <GitHubIcon className="h-4 w-4" />
                    Source
                  </a>
                )}
                {project.links.demo && (
                  <a href={project.links.demo} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-fg/25 bg-(--pro-card)/70 px-5 text-sm font-medium">
                    <ExternalLink size={15} />
                    Live demo
                  </a>
                )}
              </div>
            )}
          </Reveal>

          <Reveal delay={0.1}>
            {project.dev && <DevModeToggle className="mb-10" />}
            <Frame
              on
              label={
                project.dev ? (
                  <>
                    <span className="pro-view-design-inline">{project.slug}.fig</span>
                    <span className="pro-view-dev-inline">&lt;/&gt; {project.dev.codeFile}</span>
                  </>
                ) : (
                  `${project.slug}.fig`
                )
              }
              size="1440 × 900"
            >
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-fg/10 bg-(--pro-sunk) p-5 sm:p-7">
                <DesignDevSwap dev={project.dev} design={<ProjectVisual kind={project.visual} />} />
              </div>
            </Frame>
          </Reveal>
        </header>

        <div className="mt-6">
          <Block index={1} title="Problem">
            <p>{project.problem}</p>
          </Block>
          <Block index={2} title="Solution">
            <p>{project.solution}</p>
          </Block>
          <Block index={3} title="Architecture">
            <Bullets items={project.architecture} />
          </Block>
          <Block index={4} title="Approach">
            <ol className="space-y-3">
              {project.approach.map((a, i) => (
                <li key={a} className="flex gap-4">
                  <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-fg font-mono text-[11px] font-bold text-fg">{i + 1}</span>
                  {a}
                </li>
              ))}
            </ol>
          </Block>
          <Block index={5} title="Challenges">
            <Bullets items={project.challenges} />
          </Block>
          <Block index={6} title="Outcome">
            {project.outcomes.length > 0 ? <Bullets items={project.outcomes} /> : <p className="font-mono text-sm text-fg/50">Verified results will be added once available.</p>}
          </Block>
        </div>

        {next && next.slug !== project.slug && (
          <Link
            href={`${PRO_PATH}/projects/${next.slug}`}
            className="group mb-24 mt-12 flex flex-col gap-4 rounded-2xl border border-fg/10 bg-(--pro-card) p-8 transition-shadow duration-500 hover:shadow-[0_40px_80px_-40px_rgb(var(--shadow-rgb)/0.5)] sm:flex-row sm:items-center sm:justify-between sm:p-12"
          >
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-fg/50">Next · Frame {pad(nextIdx + 1)}</span>
            <span className="flex items-center gap-4 font-display text-3xl font-bold tracking-[-0.035em] sm:text-5xl">
              <span className="relative">
                {next.title}
                <Squiggle className="absolute -bottom-2 left-0 h-3 w-full opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              </span>
              <ArrowRight className="h-8 w-8 shrink-0 transition-transform duration-500 group-hover:translate-x-2" />
            </span>
          </Link>
        )}
      </div>
    </article>
  )
}
