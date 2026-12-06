'use client'

import { ArrowRight, Play } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, useSyncExternalStore, type CSSProperties } from 'react'
import { IntroStory } from '@/components/sections/IntroStory'
import { ANIME_AUTOSTART_KEY, INTRO_PATH } from '@/data/profile'
import { unlockAudio } from '@/lib/sound'
import { useAppSelector } from '@/store/hooks'

/* Home: after the loading screen, the visitor picks ONE intro.
   Professional plays the classic intro right here; Anime opens /intro and starts straight away.
   The click also counts as the interaction browsers need before they allow sound. */
const noopSubscribe = () => () => {}

export function IntroChooser() {
  const [choice, setChoice] = useState<'pro' | null>(null)
  const introDone = useAppSelector((s) => s.ui.introDone)
  // introDone can flip before this page hydrates, so only use it once hydrated (keeps server and client HTML equal).
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  )
  const router = useRouter()

  if (choice === 'pro') return <IntroStory />

  const playPro = () => {
    unlockAudio()
    setChoice('pro')
    window.scrollTo(0, 0)
  }

  const playAnime = () => {
    unlockAudio()
    try {
      sessionStorage.setItem(ANIME_AUTOSTART_KEY, '1')
    } catch {
      /* storage unavailable: the anime intro will show its own play button instead */
    }
    router.push(INTRO_PATH)
  }

  return (
    <section
      id="home"
      aria-labelledby="chooser-title"
      className={`chooser relative flex h-[100svh] flex-col overflow-clip md:flex-row ${hydrated && introDone ? 'chooser--in' : ''}`}
    >
      <h1 id="chooser-title" className="sr-only">
        Choose your intro
      </h1>

      {/* ── Professional ── */}
      <button
        type="button"
        onClick={playPro}
        aria-label="Play the professional intro"
        className="chooser__side chooser__side--pro group relative flex flex-1 flex-col justify-center overflow-hidden bg-[#ECECEF] px-[var(--gutter)] pt-[calc(var(--nav-h)+1.5rem)] text-left text-[#0E0E11] pb-14 md:pb-0 md:pl-[max(var(--gutter),4vw)] md:pr-[8vw]"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-60 [background-image:linear-gradient(rgb(14_14_17/0.06)_1px,transparent_1px),linear-gradient(90deg,rgb(14_14_17/0.06)_1px,transparent_1px)] [background-size:48px_48px]"
        />
        <div className="chooser__content relative max-w-md">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-[#0E0E11]/55">01 · Professional</p>
          <p className="mt-4 font-display text-[clamp(2.4rem,5.5vw,5rem)] font-semibold leading-[0.92] tracking-[-0.045em]">
            The classic
            <br />
            intro.
          </p>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#0E0E11]/65 sm:text-base">
            A clean, designer-style story: who I am, what I build and how I work.
          </p>
          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.25em] text-[#0E0E11]/45">≈ 12 seconds · Sound on</p>
          <span className="mt-7 inline-flex min-h-12 items-center gap-3 rounded-full bg-[#0E0E11] px-6 text-sm font-medium text-white transition-[gap,box-shadow] duration-300 group-hover:gap-5 group-hover:shadow-[0_14px_40px_-12px_rgb(14_14_17/0.6)]">
            Play professional intro
            <ArrowRight size={16} />
          </span>
        </div>
      </button>

      {/* ── Divider badge ── */}
      <div aria-hidden="true" className="chooser__or pointer-events-none absolute left-1/2 top-1/2 z-10 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-4 border-[#0B0B0F] bg-white font-display text-sm font-bold uppercase text-[#0B0B0F] shadow-[0_0_0_4px_#FF2D3D] sm:h-20 sm:w-20 sm:text-base">
        or
      </div>

      {/* ── Crazy anime ── */}
      <button
        type="button"
        onClick={playAnime}
        aria-label="Play the crazy anime intro"
        className="chooser__side chooser__side--anime group relative flex flex-1 flex-col justify-center overflow-hidden bg-[#0B0B0F] px-[var(--gutter)] pb-10 pt-14 text-left text-white md:pl-[8vw] md:pr-[max(var(--gutter),4vw)] md:pt-[calc(var(--nav-h)+1.5rem)]"
      >
        <div aria-hidden="true" className="anime-speedlines absolute inset-0 transition-opacity duration-500 group-hover:opacity-100 md:opacity-70" style={{ '--sl-x': '60%', '--sl-y': '50%' } as CSSProperties} />
        <div aria-hidden="true" className="anime-halftone absolute inset-0" />
        <div aria-hidden="true" className="absolute -bottom-32 -right-24 h-[34rem] w-[34rem] rounded-full bg-[#FF2D3D]/25 blur-[110px] transition-opacity duration-500 group-hover:opacity-100 md:opacity-60" />
        <p aria-hidden="true" className="chooser__kanji absolute -right-6 top-1/2 -translate-y-1/2 select-none font-display text-[clamp(10rem,30vw,26rem)] font-bold leading-none text-transparent [-webkit-text-stroke:2px_rgb(255_45_61/0.35)]">
          狂
        </p>
        <div className="chooser__content relative max-w-md">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-[#FF2D3D]">02 · 第零話 Episode 00</p>
          <p className="mt-4 font-display text-[clamp(2.4rem,5.5vw,5rem)] font-bold uppercase leading-[0.88] tracking-[-0.04em] [text-shadow:4px_4px_0_#FF2D3D]">
            The crazy
            <br />
            <span className="anime-outline [text-shadow:none]">anime intro.</span>
          </p>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/70 sm:text-base">
            Sword slashes, a name slam, LIMIT BREAK and an original anime-rock score.
          </p>
          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.25em] text-white/45">≈ 20 seconds · Sound on</p>
          <span className="mt-7 inline-flex min-h-12 items-center gap-3 bg-[#FF2D3D] px-6 font-mono text-xs font-bold uppercase tracking-[0.2em] text-white shadow-[4px_4px_0_#000] transition-[gap,transform] duration-300 [clip-path:polygon(10px_0,100%_0,calc(100%-10px)_100%,0_100%)] group-hover:gap-5">
            <Play size={15} className="fill-white" />
            Play anime intro
          </span>
        </div>
      </button>
    </section>
  )
}
