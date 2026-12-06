import { ArrowDown, Download } from 'lucide-react'
import { Reveal } from '@/components/animations/Reveal'
import { Chip, Cursor, Frame, Pill } from '@/components/pro/ProUI'
import { Squiggle } from '@/components/pro/Squiggle'
import { MagneticButton } from '@/components/ui/MagneticButton'
import { profile } from '@/data/profile'

const FIRST_NAME = profile.name.split(/\s+/)[0] ?? profile.name

/* Opens the professional page. It picks up where the classic intro ends: the name,
   the portrait in a selection frame, then an "inspector" panel with the details. */
export function ProAbout() {
  const props: [string, string][] = [
    ['Role', profile.snapshot.role as string],
    ['Focus', profile.snapshot.focus as string],
    ['Location', profile.location],
    ['Status', profile.availability.label],
    ['Mindset', profile.snapshot.mindset as string],
  ]

  return (
    <section id="about" aria-labelledby="about-title" className="pro-scope relative isolate overflow-clip pt-[calc(var(--nav-h)+3rem)]">
      <div aria-hidden="true" className="pro-grid absolute inset-0 -z-10 opacity-70" />

      {/* Canvas chrome, like the intro's frame labels */}
      <div aria-hidden="true" className="container-x flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.25em] text-fg/40">
        <span>Frame — About</span>
        <span className="hidden sm:inline">1440 × Auto · 100%</span>
      </div>

      <div className="container-x grid items-end gap-14 pb-20 pt-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
        <div>
          <Reveal>
            <p className="flex flex-wrap items-center gap-2">
              <Chip>&lt;section&gt; · About</Chip>
              <span className="inline-flex items-center gap-2 rounded-full border border-fg/15 bg-(--pro-card)/70 px-3 py-1 font-mono text-[11px] text-fg/70">
                <span className="h-2 w-2 rounded-full bg-green" />
                {profile.availability.label}
              </span>
            </p>
          </Reveal>

          <Reveal delay={0.05}>
            <Frame on label="<h1> · Name" size="Fill × Hug" className="mt-10 inline-block">
              <h1 id="about-title" className="font-display text-[clamp(3.4rem,1rem+11vw,10rem)] font-bold leading-[0.88] tracking-[-0.055em]">
                <span className="sr-only">{profile.name} — </span>
                <span aria-hidden="true">
                  {FIRST_NAME}
                  <span className="text-accent">.</span>
                </span>
                <span className="sr-only">{profile.role}</span>
              </h1>
            </Frame>
          </Reveal>

          <Reveal delay={0.1}>
            <p className="mt-12 font-display text-sm font-bold uppercase tracking-[0.2em] sm:text-base">{profile.role}</p>
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.22em] text-fg/55 sm:text-xs">{(profile.snapshot.stack as string[]).join(' · ')}</p>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-fg-2 sm:text-xl">
              I build{' '}
              <span className="relative inline-block whitespace-nowrap font-medium text-fg">
                reliable backends
                <Squiggle className="absolute -bottom-1.5 left-0 h-2 w-full" />
              </span>
              , scalable APIs and clean interfaces that turn complex ideas into software people can trust.
            </p>
          </Reveal>

          <Reveal delay={0.15} className="mt-9 flex flex-wrap gap-3">
            <MagneticButton href="#work" className="bg-(--pro-ink)! text-(--pro-ink-fg)!">
              See the work
              <ArrowDown size={16} />
            </MagneticButton>
            <MagneticButton href={profile.resume.href} download={profile.resume.fileName} variant="outline" className="border-fg/25! bg-(--pro-card)/70!">
              <Download size={16} />
              Resume
            </MagneticButton>
          </Reveal>
        </div>

        {/* Portrait in a selection frame */}
        <Reveal delay={0.1} className="relative mx-auto w-full max-w-md lg:mx-0 lg:justify-self-end">
          <Frame on label="rinshad.webp" size="Image · Fill">
            <div className="relative aspect-[1122/1076] overflow-hidden bg-[#0B0B0F]">
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-3/4 bg-[radial-gradient(60%_60%_at_50%_70%,rgb(var(--accent-rgb)/0.55),transparent_70%)]" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/intro/rinshad.webp" alt={`Portrait of ${profile.name}`} width={1122} height={1076} className="relative h-full w-full object-cover object-bottom" />
            </div>
          </Frame>
          <span aria-hidden="true" className="absolute -left-4 top-[18%] hidden rounded border border-fg/10 bg-(--pro-card)/85 px-2 py-1 font-mono text-[10px] text-fg/70 backdrop-blur sm:block lg:-left-24">
            Pen · P
          </span>
          <Cursor name={FIRST_NAME} className="absolute -bottom-12 right-2 sm:-right-6" />
        </Reveal>
      </div>

      {/* Bio + inspector */}
      <div className="container-x grid gap-10 border-t border-fg/10 py-20 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
        <Reveal>
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-fg/50">
            <span className="text-fg">01</span> · About me
          </p>
          <div className="mt-6 space-y-5 text-base leading-relaxed text-fg-2 sm:text-lg">
            {profile.bio.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="rounded-xl border border-fg/10 bg-(--pro-card) shadow-[0_30px_70px_-40px_rgb(var(--shadow-rgb)/0.45)]">
            <div className="flex items-center justify-between border-b border-fg/10 px-5 py-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-fg/60">Properties</span>
              <Chip>Rinshad.profile</Chip>
            </div>
            <dl className="divide-y divide-fg/10">
              {props.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-3 px-5 py-3 text-sm">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.15em] text-fg/45">{k}</dt>
                  <dd className="font-medium text-fg">{v}</dd>
                </div>
              ))}
              <div className="grid grid-cols-[6.5rem_1fr] gap-3 px-5 py-3 text-sm">
                <dt className="font-mono text-[11px] uppercase tracking-[0.15em] text-fg/45">Stack</dt>
                <dd className="flex flex-wrap gap-1.5">
                  {(profile.snapshot.stack as string[]).map((s) => (
                    <Pill key={s} className="px-2.5 py-0.5 text-[11px]">
                      {s}
                    </Pill>
                  ))}
                </dd>
              </div>
            </dl>
          </div>
        </Reveal>
      </div>

      {/* Principles as layers */}
      <div className="container-x grid gap-5 pb-20 md:grid-cols-3">
        {profile.cards.map((c, i) => (
          <Reveal key={c.title} delay={i * 0.06}>
            <Frame label={`Layer 0${i + 1}`} className="h-full">
              <div className="h-full rounded-xl border border-fg/10 bg-(--pro-card)/80 p-6 backdrop-blur">
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-accent">0{i + 1}</p>
                <h3 className="mt-3 font-display text-xl font-semibold tracking-tight">{c.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-fg-2">{c.body}</p>
              </div>
            </Frame>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
