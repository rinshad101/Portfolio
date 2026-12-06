import type { CSSProperties, ReactNode } from 'react'

/** Shared building blocks for the anime-styled sections (About, Work, Skills, Experience, Contact). */

export const ANIME_RED = '#FF2D3D'

/** Kanji numerals for panel / mission numbers. */
export const KANJI_NUM = ['壱', '弐', '参', '肆', '伍', '陸', '漆', '捌', '玖', '拾']

/** Red corner brackets for "status window" frames. The parent must be `relative`. */
export function Brackets() {
  const c = 'absolute h-3 w-3 border-[#FF2D3D]'
  return (
    <span aria-hidden="true">
      <span className={`${c} -left-px -top-px border-l-2 border-t-2`} />
      <span className={`${c} -right-px -top-px border-r-2 border-t-2`} />
      <span className={`${c} -bottom-px -left-px border-b-2 border-l-2`} />
      <span className={`${c} -bottom-px -right-px border-b-2 border-r-2`} />
    </span>
  )
}

/** Background for a section: speed lines from a focus point, halftone, and a giant vertical kanji watermark. */
export function AnimeBackdrop({ kanji, focus = '75% 30%', side = 'right' }: { kanji: string; focus?: string; side?: 'left' | 'right' }) {
  const [x, y] = focus.split(' ')
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div className="absolute -top-40 left-1/2 h-[30rem] w-[60rem] -translate-x-1/2 rounded-full bg-[#FF2D3D]/10 blur-[120px]" />
      <div className="anime-speedlines absolute inset-0" style={{ '--sl-x': x, '--sl-y': y } as CSSProperties} />
      <div className="anime-halftone absolute inset-0" />
      <p
        className={`absolute top-24 select-none font-display text-[clamp(6rem,14vw,13rem)] font-bold leading-none text-white/[0.04] [writing-mode:vertical-rl] ${side === 'right' ? '-right-4' : '-left-4'}`}
      >
        {kanji}
      </p>
    </div>
  )
}

/** A slanted red tape with scrolling text: the opening "title card" of each section. */
export function AnimeTape({ words }: { words: string[] }) {
  const run = words.flatMap((w) => [w, '✦'])
  return (
    <div aria-hidden="true" className="anime-tape relative z-10 -mx-4 select-none py-2">
      <div className="anime-tape__track font-mono text-xs font-bold uppercase tracking-[0.3em] sm:text-sm">
        {[0, 1].map((k) => (
          <span key={k} className="flex shrink-0 gap-6 pr-6">
            {[...run, ...run, ...run].map((w, i) => (
              <span key={i}>{w}</span>
            ))}
          </span>
        ))}
      </div>
    </div>
  )
}

interface AnimeHeadingProps {
  id: string
  no: string
  label: string
  episode: string
  children: ReactNode
  aside?: ReactNode
}

/** Section heading: number + label, episode line, and a heavy uppercase title with a red offset shadow. */
export function AnimeHeading({ id, no, label, episode, children, aside }: AnimeHeadingProps) {
  return (
    <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
      <div>
        <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.3em] text-white/50">
          <span className="text-[#FF2D3D]">{no}</span>
          <span className="h-px w-10 bg-white/20" />
          {label}
        </p>
        <p className="mt-2 font-mono text-xs uppercase tracking-[0.25em] text-[#FF2D3D]">{episode}</p>
        <h2
          id={id}
          className="mt-6 font-display text-[clamp(2.9rem,1rem+6.5vw,7rem)] font-bold uppercase leading-[0.85] tracking-[-0.045em] text-[#F5F5F7] [text-shadow:4px_4px_0_#FF2D3D]"
        >
          {children}
        </h2>
      </div>
      {aside && <div className="max-w-sm">{aside}</div>}
    </div>
  )
}

/** Manga narration box used for a section's short intro line. */
export function Narration({ children }: { children: ReactNode }) {
  return <p className="anime-box anime-box--quiet text-sm leading-relaxed text-white/80 sm:text-base">{children}</p>
}
