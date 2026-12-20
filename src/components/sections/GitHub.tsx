import { ArrowUpRight, GitFork, Star } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/animations/Reveal";
import {
  AnimeBackdrop,
  AnimeHeading,
  AnimeTape,
  KANJI_NUM,
  Narration,
} from "@/components/ui/Anime";
import { GitHubIcon } from "@/components/ui/BrandIcons";
import { ContributionGraph } from "@/components/ui/ContributionGraph";
import { githubSocial, profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { getContributions, getRepos } from "@/lib/github";

interface RepoCardData {
  key: string;
  name: string;
  description: string;
  href: string;
  external: boolean;
  tags: string[];
  stars?: number;
  forks?: number;
  language?: string | null;
}

export async function GitHub() {
  const [result, contributions] = await Promise.all([
    getRepos(profile.githubUsername, 3),
    getContributions(profile.githubUsername),
  ]);

  const cards: RepoCardData[] =
    result.status === "ok" && result.repos.length > 0
      ? result.repos.map((r) => ({
          key: r.name,
          name: r.name,
          description: r.description ?? "No description provided.",
          href: r.url,
          external: true,
          tags: r.topics.length ? r.topics : r.language ? [r.language] : [],
          stars: r.stars,
          forks: r.forks,
          language: r.language,
        }))
      : // Fallback: curated project data from src/data/projects.ts
        projects.slice(0, 3).map((p) => ({
          key: p.slug,
          name: p.slug,
          description: p.summary,
          href: p.links.github ?? `/projects/${p.slug}`,
          external: Boolean(p.links.github),
          tags: p.stack.slice(0, 4),
        }));

  const live = result.status === "ok" && result.repos.length > 0;

  return (
    <section
      id="github"
      aria-labelledby="github-title"
      className="anime-scope relative isolate overflow-clip"
    >
      <AnimeTape
        words={["Training grounds", "修行", "Open source", "トレーニング"]}
      />
      <div className="relative pb-[clamp(5rem,10vw,9rem)] pt-[clamp(4rem,8vw,7rem)]">
        <AnimeBackdrop kanji="修行" focus="30% 30%" side="left" />
        <div className="container-x">
          <AnimeHeading
            id="github-title"
            no="05"
            label="Open Source"
            episode="第五話 Episode 05 — Training grounds"
            aside={
              <Reveal delay={0.15} className="flex flex-col items-start gap-4">
                <Narration>
                  {live
                    ? "Daily training in public: recent repositories, pulled live from GitHub."
                    : "Training scrolls and experiments. Source links appear as projects are published."}
                </Narration>
                {githubSocial && (
                  <a
                    href={githubSocial.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex min-h-11 items-center gap-2 border border-white/20 bg-black px-5 font-mono text-xs uppercase tracking-[0.15em] text-white transition-colors hover:border-[#FF2D3D] hover:bg-[#FF2D3D]/10"
                  >
                    <GitHubIcon className="h-4 w-4 text-[#FF2D3D]" />
                    {githubSocial.handle}
                    <ArrowUpRight
                      size={14}
                      className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </a>
                )}
              </Reveal>
            }
          >
            Training <br />
            <span className="anime-outline [text-shadow:none]">Grounds.</span>
          </AnimeHeading>

          {contributions && (
            <Reveal className="mt-14">
              <ContributionGraph
                data={contributions}
                profileUrl={githubSocial?.href}
                variant="anime"
              />
            </Reveal>
          )}
          <ul
            className={`${contributions ? "mt-5" : "mt-14"} grid gap-5 sm:grid-cols-2 lg:grid-cols-3`}
          >
            {cards.map((card, i) => {
              const content = (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <span className="bg-[#FF2D3D] px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-white">
                      Scroll {String(i + 1).padStart(2, "0")}
                    </span>
                    <span
                      aria-hidden="true"
                      className="anime-kanji-num font-display text-5xl font-bold"
                    >
                      {KANJI_NUM[i] ?? ""}
                    </span>
                  </div>
                  <h3 className="mt-4 break-all font-display text-lg font-bold uppercase tracking-tight text-[#F5F5F7] transition-colors group-hover:text-[#FF2D3D]">
                    {card.name}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-white/70">
                    {card.description}
                  </p>
                  <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-6">
                    {card.tags.map((t) => (
                      <span
                        key={t}
                        className="anime-chip font-mono text-[11px]"
                      >
                        {t}
                      </span>
                    ))}
                    {card.stars !== undefined && (
                      <span className="ml-auto flex items-center gap-3 font-mono text-xs text-white/50">
                        <span className="flex items-center gap-1">
                          <Star size={12} aria-hidden="true" />
                          <span className="sr-only">Stars:</span>
                          {card.stars}
                        </span>
                        <span className="flex items-center gap-1">
                          <GitFork size={12} aria-hidden="true" />
                          <span className="sr-only">Forks:</span>
                          {card.forks}
                        </span>
                      </span>
                    )}
                  </div>
                </>
              );
              const className =
                "anime-mission group relative flex h-full flex-col overflow-hidden p-6 pl-7";
              return (
                <Reveal as="li" key={card.key} delay={(i % 3) * 0.08}>
                  {card.external ? (
                    <a
                      href={card.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={className}
                    >
                      {content}
                    </a>
                  ) : (
                    <Link href={card.href} className={className}>
                      {content}
                    </Link>
                  )}
                </Reveal>
              );
            })}
          </ul>
          {result.status === "error" && (
            <p className="mt-6 font-mono text-xs text-white/45">
              Live GitHub data is temporarily unavailable ({result.reason}).
              Showing curated projects instead.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
