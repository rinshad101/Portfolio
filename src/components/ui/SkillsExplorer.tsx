'use client'

import { Cpu, Database, Layers, Monitor, ShieldCheck, Wrench } from 'lucide-react'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { BentoVisual } from '@/components/ui/BentoVisuals'
import { cn } from '@/lib/utils'
import type { SkillGroup } from '@/types'

const icons = {
  backend: Cpu,
  database: Database,
  security: ShieldCheck,
  frontend: Monitor,
  tools: Wrench,
  architecture: Layers,
} as const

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
  const Icon = icons[group.id as keyof typeof icons] ?? Cpu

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
          const TabIcon = icons[g.id as keyof typeof icons] ?? Cpu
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
                'group relative isolate flex min-h-11 shrink-0 items-center gap-3 overflow-hidden rounded-2xl border px-4 py-2.5 text-left transition-colors duration-300 lg:flex-1 lg:py-3',
                selected ? 'border-accent/40 text-fg' : 'border-line/70 text-fg-2 hover:border-line hover:text-fg',
              )}
            >
              {selected && (
                <motion.span
                  layoutId="skill-tab-bg"
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,rgb(var(--accent-rgb)/0.18),rgb(var(--accent-rgb)/0.04))]"
                  transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                />
              )}
              <TabIcon size={16} aria-hidden="true" className={cn('shrink-0 transition-colors', selected ? 'text-accent-2' : 'text-muted group-hover:text-fg-2')} />
              <span className="whitespace-nowrap text-sm font-medium">{g.title}</span>
              <span className="ml-auto hidden font-mono text-[11px] text-muted lg:inline">{pad(g.items.length)}</span>
              {/* Auto-play progress */}
              {selected && cycling && (
                <motion.span
                  key={`progress-${active}`}
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-accent"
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
        className="surface group/panel relative min-h-[17rem] overflow-hidden md:min-h-[23rem] rounded-3xl p-6 sm:p-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/panel:opacity-100"
          style={{ background: 'radial-gradient(22rem circle at var(--mx, 50%) var(--my, 50%), rgb(var(--accent-rgb) / 0.12), transparent 70%)' }}
        />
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
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-bg/60 text-accent-2">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <span className="font-mono text-xs text-muted">
                  {pad(active + 1)} / {pad(groups.length)}
                </span>
              </div>
              <h3 className="mt-5 font-display text-2xl font-semibold tracking-tight sm:text-3xl">{group.title}</h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-fg-2 sm:text-base">{group.blurb}</p>

              <ul className="mt-6 flex flex-wrap gap-2" aria-label={`${group.title} skills`}>
                {group.items.map((item, i) => (
                  <motion.li
                    key={item}
                    initial={{ opacity: 0, y: 10, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.4, delay: 0.08 + i * 0.04, ease: EASE }}
                    whileHover={{ y: -3 }}
                    className="cursor-default rounded-full border border-line bg-bg/60 px-3.5 py-1.5 font-mono text-xs text-fg transition-colors hover:border-accent/60 hover:text-accent-2"
                  >
                    {item}
                  </motion.li>
                ))}
              </ul>
            </div>

            <div className="hidden h-44 rounded-2xl border border-line/60 bg-bg/40 p-4 md:block">
              <BentoVisual kind={group.visual} />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
