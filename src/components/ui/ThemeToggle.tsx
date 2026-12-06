'use client'

import { Moon, Sun } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useSyncExternalStore, type MouseEvent } from 'react'
import { cn } from '@/lib/utils'

type Theme = 'dark' | 'light'
/** `site`: the general theme (dark by default). `pro`: the professional pages' own theme (light by default, like the classic intro). */
type Scope = 'site' | 'pro'

interface ScopeConfig {
  /** <html> data attribute (camelCase dataset key) that holds the non-default theme. */
  attr: 'theme' | 'proTheme'
  storageKey: string
  fallback: Theme
  color: Record<Theme, string>
}

const SCOPES: Record<Scope, ScopeConfig> = {
  site: { attr: 'theme', storageKey: 'btc-theme', fallback: 'dark', color: { dark: '#07090F', light: '#F5F6FA' } },
  pro: { attr: 'proTheme', storageKey: 'btc-pro-theme', fallback: 'light', color: { dark: '#0B0B0F', light: '#ECECEF' } },
}

/* The theme lives on <html data-theme / data-pro-theme> (set before paint by the boot script); subscribe to those attributes. */
const subscribe = (onChange: () => void) => {
  const mo = new MutationObserver(onChange)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-pro-theme'] })
  return () => mo.disconnect()
}

function readTheme(cfg: ScopeConfig): Theme {
  const v = document.documentElement.dataset[cfg.attr]
  return v === 'dark' || v === 'light' ? v : cfg.fallback
}

function applyTheme(cfg: ScopeConfig, next: Theme) {
  const root = document.documentElement
  if (next === cfg.fallback) delete root.dataset[cfg.attr]
  else root.dataset[cfg.attr] = next
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', cfg.color[next])
  try {
    localStorage.setItem(cfg.storageKey, next)
  } catch {
    /* storage unavailable (private mode) — the choice just won't persist */
  }
}

export function ThemeToggle({ scope = 'site', className }: { scope?: Scope; className?: string }) {
  const cfg = SCOPES[scope]
  // Server render assumes the scope's default; the client reads the real value after hydration.
  const theme = useSyncExternalStore(
    subscribe,
    () => readTheme(cfg),
    () => cfg.fallback,
  )
  const next: Theme = theme === 'dark' ? 'light' : 'dark'

  const onClick = (e: MouseEvent<HTMLButtonElement>) => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!document.startViewTransition || reduced) {
      applyTheme(cfg, next)
      return
    }
    // Circular reveal that grows from the button.
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect()
    const x = left + width / 2
    const y = top + height / 2
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    const root = document.documentElement.style
    root.setProperty('--vt-x', `${x}px`)
    root.setProperty('--vt-y', `${y}px`)
    root.setProperty('--vt-r', `${r}px`)
    document.startViewTransition(() => applyTheme(cfg, next))
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      className={cn(
        'grid h-11 w-11 place-items-center overflow-hidden rounded-xl border border-line bg-surface/60 text-fg transition-colors hover:border-accent/60 hover:text-accent',
        className,
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ y: 18, rotate: -90, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          exit={{ y: -18, rotate: 90, opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        >
          {theme === 'dark' ? <Moon size={17} /> : <Sun size={17} />}
        </motion.span>
      </AnimatePresence>
    </button>
  )
}
