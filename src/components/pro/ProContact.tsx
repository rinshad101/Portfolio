import { ArrowUpRight, Download, Mail } from 'lucide-react'
import { Reveal } from '@/components/animations/Reveal'
import { Chip, Cursor, Frame } from '@/components/pro/ProUI'
import { Squiggle } from '@/components/pro/Squiggle'
import { socialIcons } from '@/components/ui/BrandIcons'
import { ContactForm } from '@/components/ui/ContactForm'
import { CopyEmailButton } from '@/components/ui/CopyEmailButton'
import { MagneticButton } from '@/components/ui/MagneticButton'
import { activeSocials, profile } from '@/data/profile'

const FIRST_NAME = profile.name.split(/\s+/)[0] ?? profile.name

/* Ends the page the way the classic intro ends: "Let's build something reliable." */
export function ProContact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="pro-scope relative isolate overflow-clip border-t border-fg/10 py-24 sm:py-32">
      <div aria-hidden="true" className="pro-grid absolute inset-0 -z-10 opacity-70" />
      <div className="container-x">
        <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-fg/50">
          <span className="text-fg">06</span>
          <span className="h-px w-8 bg-fg/30" />
          Contact
        </p>

        <div className="mt-8 grid gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            <Reveal>
              <h2 id="contact-title" className="font-display text-[clamp(2.8rem,1rem+6vw,6.5rem)] font-bold leading-[0.92] tracking-[-0.05em]">
                Let&apos;s build something{' '}
                <span className="relative inline-block whitespace-nowrap">
                  reliable
                  <Squiggle className="absolute -bottom-[0.15em] left-0 h-[0.26em] w-full" />
                </span>
                <span className="text-accent">.</span>
              </h2>
              <p className="mt-7 max-w-md text-base leading-relaxed text-fg-2 sm:text-lg">
                Open to backend and full-stack roles. Tell me about the team, the system or the problem, and I&apos;ll reply soon.
              </p>
            </Reveal>

            <Reveal delay={0.1} className="mt-9 flex flex-wrap gap-3">
              <MagneticButton href={`mailto:${profile.email}`} className="bg-(--pro-ink)! text-(--pro-ink-fg)!">
                <Mail size={16} />
                {profile.email}
              </MagneticButton>
              <CopyEmailButton email={profile.email} className="border-fg/20! bg-(--pro-card)/70!" />
              <MagneticButton href={profile.resume.href} download={profile.resume.fileName} variant="outline" className="border-fg/25! bg-(--pro-card)/70!">
                <Download size={16} />
                Resume
              </MagneticButton>
            </Reveal>

            {activeSocials.length > 0 && (
              <Reveal delay={0.15} className="mt-12">
                <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.25em] text-fg/45">Elsewhere</p>
                <ul className="divide-y divide-fg/10 border-y border-fg/10">
                  {activeSocials.map((s) => {
                    const Icon = socialIcons[s.id]
                    return (
                      <li key={s.id}>
                        <a href={s.href} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4 py-4 text-fg-2 transition-colors hover:text-fg">
                          <Icon className="h-4 w-4 text-fg" />
                          <span className="font-display text-lg font-semibold text-fg">{s.label}</span>
                          <span className="font-mono text-xs">{s.handle}</span>
                          <ArrowUpRight size={16} className="ml-auto transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
                        </a>
                      </li>
                    )
                  })}
                </ul>
              </Reveal>
            )}
          </div>

          <Reveal delay={0.1} y={40} className="relative">
            <Frame on label="<form> · Message" size="Auto layout">
              <ContactForm fallbackEmail={profile.email} />
            </Frame>
            <Cursor name={FIRST_NAME} className="absolute -bottom-14 left-6" />
          </Reveal>
        </div>

        <p className="mt-28 flex flex-wrap items-center justify-between gap-3 border-t border-fg/10 pt-6 font-mono text-[10px] uppercase tracking-[0.25em] text-fg/45">
          <span>
            {profile.name} · {profile.role}
          </span>
          <Chip>End of frame</Chip>
        </p>
      </div>
    </section>
  )
}
