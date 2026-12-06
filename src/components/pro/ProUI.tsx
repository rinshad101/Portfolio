import type { ReactNode } from 'react'
import { Squiggle } from '@/components/pro/Squiggle'
import { cn } from '@/lib/utils'

/* Shared pieces for the professional details page. They borrow the classic intro's
   design-tool language: accent annotation chips, selection frames with square handles,
   a multiplayer cursor, hand-drawn squiggles and rounded step pills. */

/** Small design-tool annotation chip (same look as the classic intro's chips). */
export function Chip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-[4px] bg-accent px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none text-white',
        className,
      )}
    >
      {children}
    </span>
  )
}

const HANDLES = [
  [0, 0],
  [50, 0],
  [100, 0],
  [0, 50],
  [100, 50],
  [0, 100],
  [50, 100],
  [100, 100],
] as const

/** Selection frame with 8 handles. Shows on hover/focus, or always with `on`. */
export function Frame({ children, label, size, on = false, className }: { children: ReactNode; label?: ReactNode; size?: ReactNode; on?: boolean; className?: string }) {
  return (
    <div className={cn('pro-frame', on && 'pro-frame--on', className)}>
      {children}
      <div aria-hidden="true" className="pro-frame__box">
        {HANDLES.map(([x, y]) => (
          <span key={`${x}-${y}`} className="pro-frame__handle" style={{ left: `${x}%`, top: `${y}%` }} />
        ))}
        {label && <Chip className="absolute -top-6 left-0">{label}</Chip>}
        {size && <Chip className="absolute -bottom-6 left-1/2 -translate-x-1/2">{size}</Chip>}
      </div>
    </div>
  )
}

/** Multiplayer cursor with a name chip. */
export function Cursor({ name, className }: { name: string; className?: string }) {
  return (
    <div aria-hidden="true" className={cn('pointer-events-none flex items-start gap-1', className)}>
      <svg width="18" height="18" viewBox="0 0 18 18" className="drop-shadow">
        <path d="M2 1l13 7-6 1.5L6.5 16z" fill="var(--accent)" stroke="white" strokeWidth="1.2" />
      </svg>
      <Chip className="mt-3">{name}</Chip>
    </div>
  )
}

/** Outlined pill, like the intro's step pills. */
export function Pill({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex items-center rounded-full border border-fg/80 px-3 py-1 text-xs font-medium text-fg', className)}>
      {children}
    </span>
  )
}

/**
 * Section heading: a numbered layer label, then a big display title whose
 * highlighted word gets a hand-drawn accent underline.
 */
export function SectionHead({
  id,
  no,
  layer,
  before,
  mark,
  after,
  intro,
  aside,
}: {
  id: string
  no: string
  layer: string
  before?: string
  mark: string
  after?: string
  intro?: ReactNode
  aside?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div className="max-w-3xl">
        <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-fg/50">
          <span className="text-fg">{no}</span>
          <span className="h-px w-8 bg-fg/30" />
          {layer}
        </p>
        <h2 id={id} className="mt-5 font-display text-[clamp(2.4rem,1.2rem+4.5vw,5rem)] font-bold leading-[0.95] tracking-[-0.045em]">
          {before && <>{before} </>}
          <span className="relative inline-block whitespace-nowrap">
            {mark}
            <Squiggle className="absolute -bottom-[0.18em] left-0 h-[0.28em] w-full" />
          </span>
          {after}
          <span className="text-accent">.</span>
        </h2>
        {intro && <p className="mt-6 max-w-xl text-base leading-relaxed text-fg-2 sm:text-lg">{intro}</p>}
      </div>
      {aside}
    </div>
  )
}

/** Section shell with the intro's light canvas and grid. */
export function ProSection({ id, labelledBy, children, className, grid = false }: { id: string; labelledBy: string; children: ReactNode; className?: string; grid?: boolean }) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn('pro-scope relative isolate overflow-clip py-24 sm:py-32', className)}>
      {grid && <div aria-hidden="true" className="pro-grid absolute inset-0 -z-10 opacity-70" />}
      <div className="container-x">{children}</div>
    </section>
  )
}
