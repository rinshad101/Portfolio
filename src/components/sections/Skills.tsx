import { Reveal } from '@/components/animations/Reveal'
import { AnimeBackdrop, AnimeHeading, AnimeTape, Narration } from '@/components/ui/Anime'
import { SkillsExplorer } from '@/components/ui/SkillsExplorer'
import { skills } from '@/data/skills'

export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="anime-scope relative isolate overflow-clip">
      <AnimeTape words={['Ability list', '能力', 'Skills', 'スキル']} />
      <div className="relative pb-[clamp(5rem,10vw,9rem)] pt-[clamp(4rem,8vw,7rem)]">
        <AnimeBackdrop kanji="能力" focus="20% 60%" side="left" />
        <div className="container-x">
          <AnimeHeading
            id="skills-title"
            no="03"
            label="Skills"
            episode="第三話 Episode 03 — Power system"
            aside={
              <Reveal delay={0.15}>
                <Narration>A backend-first fighting style, rounded out with the frontend and tooling needed to finish every battle.</Narration>
              </Reveal>
            }
          >
            Ability <br />
            <span className="anime-outline [text-shadow:none]">List.</span>
          </AnimeHeading>

          <Reveal y={40}>
            <SkillsExplorer groups={skills} />
          </Reveal>
        </div>
      </div>
    </section>
  )
}
