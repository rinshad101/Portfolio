'use client'

import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { Brackets } from '@/components/ui/Anime'
import { BentoVisual } from '@/components/ui/BentoVisuals'
import { TechLabel } from '@/components/ui/TechIcon'
import { cn } from '@/lib/utils'
import type { SkillGroup } from '@/types'

/** A kanji "crest" for each ability school. */
const crests: Record<string, string> = {
  backend: '核',
  database: '蔵',
  security: '盾',
  frontend: '映',
  tools: '匠',
}

/** How long each category stays up while the explorer auto-plays. */
const CYCLE_MS = 5000
const EASE = [0.16, 1, 0.3, 1] as const

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Compact, tabbed skills explorer: categories on the left, one detail panel on the right.
 * Auto-cycles while in view until the visitor picks a tab (never for reduced motion).
 */
export function SkillsExplorer({ groups }: { groups: SkillGroup[] }) {
  const [active, setActive] = useState(0)
  const [autoplay, setAutoplay] = useState(true)
  const [paused, setPaused] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const tabs = useRef<Array<HTMLButtonElement | null>>([])
  const inView = useInView(root, { amount: 0.4 })
  const reduced = useReducedMotion()

  const cycling = autoplay && !paused && inView && !reduced
  const group = groups[active]

  useEffect(() => {
    if (!cycling) return
    const id = window.setTimeout(() => setActive((i) => (i + 1) % groups.length), CYCLE_MS)
    return () => window.clearTimeout(id)
  }, [cycling, active, groups.length])

  // On small screens the tabs are a horizontal row: keep the active pill in view (without moving the page).
  useEffect(() => {
    const tab = tabs.current[active]
    const list = tab?.parentElement
    if (!tab || !list || list.scrollWidth <= list.clientWidth) return
    list.scrollTo({ left: tab.offsetLeft - list.offsetLeft - 20, behavior: reduced ? 'auto' : 'smooth' })
  }, [active, reduced])

  const select = (i: number, focus = false) => {
    setAutoplay(false)
    setActive(i)
    if (focus) tabs.current[i]?.focus()
  }

  const onTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = groups.length - 1
    const next: Record<string, number> = {
      ArrowDown: active === last ? 0 : active + 1,
      ArrowRight: active === last ? 0 : active + 1,
      ArrowUp: active === 0 ? last : active - 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }
    if (e.key in next) {
      e.preventDefault()
      select(next[e.key]!, true)
    }
  }

  // Pointer spotlight that follows the cursor across the panel.
  const onPanelMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = panel.current
    if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - r.left}px`)
    el.style.setProperty('--my', `${e.clientY - r.top}px`)
  }

  if (!group) return null
  
  return (
    <div
      ref={root}
      className="mt-12 grid gap-4 lg:mt-16 lg:grid-cols-[minmax(0,19rem)_1fr] lg:gap-5"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* Category tabs: a scrollable pill row on small screens, a vertical list on large ones */}
      <div
        role="tablist"
        aria-label="Skill categories"
        aria-orientation="vertical"
        className="-mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:gap-1.5 lg:overflow-visible lg:px-0 lg:pb-0"
      >
        {groups.map((g, i) => {
          const selected = i === active
          return (
            <button
              key={g.id}
              ref={(el) => {
                tabs.current[i] = el
              }}
              id={`skill-tab-${g.id}`}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls="skill-panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => select(i)}
              onKeyDown={onTabKeyDown}
              className={cn(
                'anime-tab group relative isolate flex min-h-12 shrink-0 items-center gap-3 overflow-hidden border px-3 py-2 text-left lg:flex-1',
                selected ? '' : 'border-white/10 bg-black/40 text-white/70 hover:border-[#FF2D3D]/60 hover:text-white',
              )}
            >
              <span aria-hidden="true" className="anime-tab__kanji grid h-8 w-8 shrink-0 place-items-center bg-[#FF2D3D]/15 font-display text-base font-bold text-[#FF2D3D]">
                {crests[g.id] ?? '技'}
              </span>
              <span className="whitespace-nowrap font-display text-sm font-bold uppercase tracking-wide">{g.title}</span>
              <span className="ml-auto hidden pr-3 font-mono text-[11px] opacity-70 lg:inline">×{pad(g.items.length)}</span>
              {/* Auto-play progress */}
              {selected && cycling && (
                <motion.span
                  key={`progress-${active}`}
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-white"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: CYCLE_MS / 1000, ease: 'linear' }}
                />
              )}
            </button>
          )
        })}
      </div>

      {/* Detail panel */}
      <div
        ref={panel}
        id="skill-panel"
        role="tabpanel"
        aria-labelledby={`skill-tab-${group.id}`}
        onPointerMove={onPanelMove}
        className="group/panel relative min-h-[17rem] overflow-hidden border-2 border-white/80 bg-black p-6 shadow-[8px_8px_0_#FF2D3D] sm:p-8 md:min-h-[23rem]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/panel:opacity-100"
          style={{ background: 'radial-gradient(22rem circle at var(--mx, 50%) var(--my, 50%), rgb(255 45 61 / 0.16), transparent 70%)' }}
        />
        <div aria-hidden="true" className="anime-speedlines anime-speedlines--panel pointer-events-none absolute inset-0 opacity-50" style={{ '--sl-x': '85%', '--sl-y': '40%' } as CSSProperties} />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={group.id}
            initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -10, filter: 'blur(6px)' }}
            transition={{ duration: 0.35, ease: EASE }}
            className="relative grid h-full gap-8 md:grid-cols-[1fr_minmax(0,17rem)] md:items-center"
          >
            <div>
              <div className="flex items-center gap-4">
                <span aria-hidden="true" className="anime-kanji-num font-display text-6xl font-bold">
                  {crests[group.id] ?? '技'}
                </span>
                <span className="font-mono text-xs uppercase tracking-[0.25em] text-white/50">
                  Ability school {pad(active + 1)} / {pad(groups.length)}
                </span>
              </div>
              <h3 className="mt-5 font-display text-3xl font-bold uppercase tracking-[-0.03em] text-[#F5F5F7] [text-shadow:3px_3px_0_#FF2D3D] sm:text-4xl">{group.title}</h3>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-white/70 sm:text-base">{group.blurb}</p>
              <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.25em] text-[#FF2D3D]">技 · Techniques learned</p>

              <ul className="mt-3 flex flex-wrap gap-2" aria-label={`${group.title} skills`}>
                {group.items.map((item, i) => (
                  <motion.li
                    key={item}
                    initial={{ opacity: 0, y: 10, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.4, delay: 0.08 + i * 0.04, ease: EASE }}
                    whileHover={{ y: -3 }}
                    className="anime-chip cursor-default font-mono text-xs transition-colors hover:bg-[#FF2D3D]"
                  >
                    <TechLabel name={item} tone="mono" />
                  </motion.li>
                ))}
              </ul>
            </div>

            <div className="relative hidden h-48 border border-white/15 bg-[#0B0B0F] p-4 pt-8 md:block">
              <Brackets />
              <p className="absolute left-3 top-2 font-mono text-[10px] uppercase tracking-[0.25em] text-[#FF2D3D]">[ Technique preview ]</p>
              <BentoVisual kind={group.visual} />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
