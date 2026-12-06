import { Reveal } from '@/components/animations/Reveal'
import { AnimeBackdrop, AnimeHeading, AnimeTape, Narration } from '@/components/ui/Anime'
import { ProjectCard } from '@/components/ui/ProjectCard'
import { projects } from '@/data/projects'

/** How many projects the Work section shows (the first one is featured full-width). */
const SHOWN = 3

export function Projects() {
  const [featured, ...rest] = projects.slice(0, SHOWN)
  return (
    <section id="work" aria-labelledby="work-title" className="anime-scope relative isolate overflow-clip">
      <AnimeTape words={['Mission board', '任務', 'Selected work', 'ミッション']} />
      <div className="relative pb-[clamp(5rem,10vw,9rem)] pt-[clamp(4rem,8vw,7rem)]">
        <AnimeBackdrop kanji="任務" focus="80% 20%" />
        <div className="container-x">
          <AnimeHeading
            id="work-title"
            no="02"
            label="Work"
            episode="第二話 Episode 02 — Mission board"
            aside={
              <Reveal delay={0.15}>
                <Narration>Every mission below started as a real problem. Open one to read the full chapter: the challenge, the plan and how it was built.</Narration>
              </Reveal>
            }
          >
            Mission <br />
            <span className="anime-outline [text-shadow:none]">Log.</span>
          </AnimeHeading>

          <div className="mt-14 grid grid-cols-1 gap-6 lg:mt-20 lg:grid-cols-2">
            {featured && (
              <Reveal className="lg:col-span-2" y={48}>
                <ProjectCard project={featured} index={0} featured />
              </Reveal>
            )}
            {rest.map((project, i) => (
              <Reveal key={project.slug} delay={(i % 2) * 0.12} y={48} className={i % 2 === 1 ? 'lg:translate-y-16' : ''}>
                <ProjectCard project={project} index={i + 1} />
              </Reveal>
            ))}
          </div>
          <div className="hidden h-16 lg:block" aria-hidden="true" />
        </div>
      </div>
    </section>
  )
}
