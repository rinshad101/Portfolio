import { ArrowUpRight, Mail } from 'lucide-react'
import { Reveal } from '@/components/animations/Reveal'
import { AnimeBackdrop, AnimeHeading, AnimeTape, Brackets, Narration } from '@/components/ui/Anime'
import { socialIcons } from '@/components/ui/BrandIcons'
import { ContactForm } from '@/components/ui/ContactForm'
import { CopyEmailButton } from '@/components/ui/CopyEmailButton'
import { activeSocials, profile } from '@/data/profile'

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="anime-scope relative isolate flex min-h-[100svh] flex-col overflow-clip">
      <AnimeTape words={['Next episode', '次回予告', 'Contact', 'つづく']} />
      <div className="relative flex flex-1 flex-col justify-center pb-12 pt-[clamp(3.5rem,7vw,6rem)] lg:pb-16">
        <AnimeBackdrop kanji="次回" focus="50% 100%" />
        <div className="container-x">
          <AnimeHeading id="contact-title" no="06" label="Contact" episode="次回予告 Next episode — Your project">
            Let&apos;s team <br />
            <span className="anime-outline [text-shadow:none]">up.</span>
          </AnimeHeading>

          <div className="mt-12 grid grid-cols-1 gap-12 lg:mt-14 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
            <div>
              <Reveal>
                <Narration>Have an interesting project, opportunity or idea? Every good story needs a new ally. I&apos;d love to hear about yours.</Narration>
              </Reveal>

              <Reveal delay={0.1} className="mt-10">
                <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.25em] text-[#FF2D3D]">通信 · Summon me</p>
                <a
                  href={`mailto:${profile.email}`}
                  className="break-all font-display text-2xl font-bold tracking-tight text-[#F5F5F7] underline decoration-[#FF2D3D] decoration-2 underline-offset-8 transition-colors hover:text-[#FF2D3D] sm:text-3xl"
                >
                  {profile.email}
                </a>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={`mailto:${profile.email}`}
                    className="group inline-flex min-h-11 items-center gap-2 bg-[#FF2D3D] px-5 font-mono text-xs font-bold uppercase tracking-[0.18em] text-white shadow-[4px_4px_0_#000] transition-transform [clip-path:polygon(10px_0,100%_0,calc(100%-10px)_100%,0_100%)] hover:-translate-y-0.5"
                  >
                    <Mail size={15} />
                    Start a conversation
                    <ArrowUpRight size={15} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                  <CopyEmailButton email={profile.email} className="rounded-none! border-white/20! bg-black! uppercase tracking-[0.15em]" />
                </div>
              </Reveal>

              {activeSocials.length > 0 && (
                <Reveal delay={0.2} className="mt-10">
                  <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.25em] text-[#FF2D3D]">仲間 · Party links</p>
                  <ul className="space-y-2">
                    {activeSocials.map((s) => {
                      const Icon = socialIcons[s.id]
                      return (
                        <li key={s.id}>
                          <a
                            href={s.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex items-center gap-4 border border-white/10 bg-black/50 px-4 py-3.5 text-white/70 transition-colors hover:border-[#FF2D3D] hover:bg-[#FF2D3D]/10 hover:text-white"
                          >
                            <Icon className="h-4 w-4 text-[#FF2D3D]" />
                            <span className="font-display font-bold uppercase tracking-wide text-[#F5F5F7]">{s.label}</span>
                            <span className="font-mono text-xs">{s.handle}</span>
                            <ArrowUpRight size={16} className="ml-auto transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                          </a>
                        </li>
                      )
                    })}
                  </ul>
                </Reveal>
              )}
            </div>

            <Reveal delay={0.1} y={40} className="anime-form relative">
              <p className="mb-4 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.25em] text-white/60">
                <span className="relative bg-black px-3 py-1.5 text-[#FF2D3D]">
                  <Brackets />
                  [ Send a message ]
                </span>
                Your turn
              </p>
              <ContactForm fallbackEmail={profile.email} />
            </Reveal>
          </div>

          <Reveal delay={0.25} className="mt-14 flex flex-wrap items-end justify-between gap-4">
            <p className="font-mono text-xs text-white/45">Based in {profile.location} · Open to remote collaboration</p>
            <p className="font-display text-2xl font-bold uppercase italic tracking-tight text-[#F5F5F7] [text-shadow:3px_3px_0_#FF2D3D] sm:text-3xl">
              To be continued…
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
