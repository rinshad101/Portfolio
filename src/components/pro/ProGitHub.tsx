import { ArrowUpRight, GitFork, Star } from 'lucide-react'
import Link from 'next/link'
import { Reveal } from '@/components/animations/Reveal'
import { ContributionGraph } from '@/components/ui/ContributionGraph'
import { Frame, Pill, ProSection, SectionHead } from '@/components/pro/ProUI'
import { GitHubIcon } from '@/components/ui/BrandIcons'
import { PRO_PATH, githubSocial, profile } from '@/data/profile'
import { projects } from '@/data/projects'
import { getContributions, getRepos } from '@/lib/github'

/* Open source: live repositories from GitHub, or the curated projects when GitHub is unavailable. */
export async function ProGitHub() {
  const [result, contributions] = await Promise.all([getRepos(profile.githubUsername, 3), getContributions(profile.githubUsername)])
  const live = result.status === 'ok' && result.repos.length > 0

  const cards = live
    ? result.repos.map((r) => ({
        key: r.name,
        name: r.name,
        description: r.description ?? 'No description provided.',
        href: r.url,
        external: true,
        tags: r.topics.length ? r.topics.slice(0, 4) : r.language ? [r.language] : [],
        stars: r.stars as number | undefined,
        forks: r.forks as number | undefined,
      }))
    : projects.slice(0, 3).map((p) => ({
        key: p.slug,
        name: p.slug,
        description: p.summary,
        href: p.links.github ?? `${PRO_PATH}/projects/${p.slug}`,
        external: Boolean(p.links.github),
        tags: p.stack.slice(0, 4),
        stars: undefined,
        forks: undefined,
      }))

  return (
    <ProSection id="github" labelledBy="github-title" grid className="border-t border-fg/10">
      <SectionHead
        id="github-title"
        no="05"
        layer="Open source"
        before="Building in"
        mark="public"
        intro={live ? 'Recent repositories, pulled live from GitHub.' : 'Experiments and projects. Source links appear as they are published.'}
        aside={
          githubSocial && (
            <a
              href={githubSocial.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-fg px-5 text-sm font-medium text-bg"
            >
              <GitHubIcon className="h-4 w-4" />
              {githubSocial.handle}
              <ArrowUpRight size={14} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          )
        }
      />

      {contributions && (
        <Reveal className="mt-16">
          <ContributionGraph data={contributions} profileUrl={githubSocial?.href} />
        </Reveal>
      )}

      <ul className={contributions ? 'mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3' : 'mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3'}>
        {cards.map((c, i) => {
          const body = (
            <>
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-fg/45">repo / {String(i + 1).padStart(2, '0')}</span>
                <ArrowUpRight size={16} className="text-fg/40 transition-[color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
              </div>
              <h3 className="mt-4 break-all font-display text-lg font-bold tracking-tight">{c.name}</h3>
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-fg-2">{c.description}</p>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-6">
                {c.tags.map((t) => (
                  <Pill key={t} className="border-fg/25 px-2.5 py-0.5 font-mono text-[11px] font-normal">
                    {t}
                  </Pill>
                ))}
                {c.stars !== undefined && (
                  <span className="ml-auto flex items-center gap-3 font-mono text-xs text-fg/50">
                    <span className="flex items-center gap-1">
                      <Star size={12} aria-hidden="true" />
                      <span className="sr-only">Stars:</span>
                      {c.stars}
                    </span>
                    <span className="flex items-center gap-1">
                      <GitFork size={12} aria-hidden="true" />
                      <span className="sr-only">Forks:</span>
                      {c.forks}
                    </span>
                  </span>
                )}
              </div>
            </>
          )
          const cls = 'group flex h-full flex-col rounded-2xl border border-fg/10 bg-(--pro-card) p-6 transition-shadow duration-500 hover:shadow-[0_30px_60px_-36px_rgb(var(--shadow-rgb)/0.5)]'
          return (
            <Reveal as="li" key={c.key} delay={(i % 3) * 0.06}>
              <Frame className="h-full">
                {c.external ? (
                  <a href={c.href} target="_blank" rel="noopener noreferrer" className={cls}>
                    {body}
                  </a>
                ) : (
                  <Link href={c.href} className={cls}>
                    {body}
                  </Link>
                )}
              </Frame>
            </Reveal>
          )
        })}
      </ul>
    </ProSection>
  )
}
