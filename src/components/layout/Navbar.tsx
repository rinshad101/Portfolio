'use client'

import { Menu, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { GlitchLogo } from '@/components/ui/GlitchLogo'
import { MagneticButton } from '@/components/ui/MagneticButton'
import { SoundToggle } from '@/components/ui/SoundToggle'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { CRAZY_PATH, INTRO_PATH, PRO_PATH, isCrazyPath, isProPath, navItems, profile, sectionHref, type SectionId } from '@/data/profile'
import { cn } from '@/lib/utils'

function useActiveSection(enabled: boolean): SectionId {
  const [active, setActive] = useState<SectionId>('about')
  useEffect(() => {
    if (!enabled) return
    const sections = navItems
      .map((n) => document.getElementById(n.id))
      .filter((el): el is HTMLElement => el !== null)
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id as SectionId)
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    sections.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [enabled])
  return active
}

export function Navbar() {
  const pathname = usePathname()
  // Both details pages (professional and crazy) are long pages whose nav follows the section in view.
  const onDetails = pathname === PRO_PATH || pathname === CRAZY_PATH
  // The crazy side (its intro, /work and its case studies) is styled as anime episodes.
  const anime = isCrazyPath(pathname)
  // The professional side matches the classic intro: light, design-tool style.
  const pro = isProPath(pathname)
  const observed = useActiveSection(onDetails)
  const active: SectionId | null = onDetails ? observed : pathname === '/' || pathname === INTRO_PATH ? 'home' : null
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)

  const href = (id: SectionId) => sectionHref(id, pathname)

  // Flag <html> so the page-wide palette switches to red-on-black.
  useEffect(() => {
    const root = document.documentElement
    if (anime) root.dataset.anime = 'on'
    else delete root.dataset.anime
  }, [anime])

  useEffect(() => {
    const root = document.documentElement
    if (pro) root.dataset.pro = 'on'
    else delete root.dataset.pro
  }, [pro])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const close = useCallback(() => {
    setOpen(false)
    toggleRef.current?.focus()
  }, [])

  // Lock scroll and move focus into the dialog while the mobile menu is open.
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const first = dialogRef.current?.querySelector<HTMLElement>('a, button')
    first?.focus()
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  const onDialogKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
      return
    }
    if (e.key !== 'Tab' || !dialogRef.current) return
    const focusables = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'))
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    if (!first || !last) return
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <nav
        aria-label="Primary"
        className={cn(
          'mx-auto flex h-14 max-w-6xl items-center justify-between border px-3 pl-4 transition-[background-color,border-color,box-shadow] duration-500 sm:h-[3.75rem]',
          // Always a solid glass bar: the intro stage is light, so a transparent nav would be unreadable.
          anime ? 'border-white/10 bg-black/85 shadow-[0_2px_0_#FF2D3D] backdrop-blur-xl' : 'rounded-2xl border-line bg-bg/80 backdrop-blur-xl',
          (scrolled || open) && 'shadow-[0_20px_50px_-20px_rgb(var(--shadow-rgb)/0.6)]',
        )}
      >
        <Link href="/" className="group flex items-center gap-2.5" aria-label={`${profile.name} — home`}>
          <span className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-bg transition-colors group-hover:border-accent/60">
            <GlitchLogo className="h-5 w-5" />
          </span>
          {anime ? (
            <span className="hidden items-baseline gap-2 sm:flex">
              <span className="font-display text-sm font-bold tracking-[0.2em] text-[#FF2D3D]">リンシャド</span>
              <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-fg-2">Portfolio</span>
            </span>
          ) : pro ? (
            <span className="hidden items-center gap-2 sm:flex">
              <span className="font-display text-sm font-bold tracking-tight text-fg">
                {profile.name.split(' ')[0]}
                <span className="text-accent">.</span>
              </span>
              <span className="rounded-[4px] bg-accent px-1.5 py-0.5 font-mono text-[10px] leading-none text-white">Portfolio</span>
            </span>
          ) : (
            <span className="hidden font-mono text-xs text-fg-2 sm:inline">
              ~/<span className="text-fg">portfolio</span>
            </span>
          )}
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const isActive = active === item.id
            return (
              <li key={item.id} className="relative">
                <a
                  href={href(item.id)}
                  aria-current={isActive ? 'true' : undefined}
                  className={cn(
                    'relative z-10 block px-4 py-2 text-sm transition-colors',
                    anime ? 'font-mono text-xs font-bold uppercase tracking-[0.15em]' : 'rounded-full',
                    isActive ? (anime ? 'text-white' : 'text-fg') : 'text-fg-2 hover:text-fg',
                  )}
                >
                  {item.label}
                </a>
                {isActive && (
                  <motion.span
                    layoutId="nav-active"
                    aria-hidden="true"
                    className={cn(
                      'absolute inset-0',
                      anime ? 'bg-[#FF2D3D] [clip-path:polygon(8px_0,100%_0,calc(100%-8px)_100%,0_100%)]' : 'rounded-full border border-line bg-elevated/70',
                    )}
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
              </li>
            )
          })}
        </ul>

        <div className="flex items-center gap-2">
          <div className="hidden md:block">
            <SoundToggle />
          </div>
          {/* The crazy side is always dark; the professional side has its own light/dark switch. */}
          {!anime && <ThemeToggle key={pro ? 'pro' : 'site'} scope={pro ? 'pro' : 'site'} />}
          <div className="hidden sm:block">
            <MagneticButton
              href={href('contact')}
              className={cn('min-h-10 px-5', anime && 'rounded-none! bg-white! font-mono text-xs font-bold uppercase tracking-[0.15em] text-black! [clip-path:polygon(8px_0,100%_0,calc(100%-8px)_100%,0_100%)]')}
              strength={0.25}
            >
              {anime ? 'Team up' : <>Let&apos;s talk</>}
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-green" />
            </MagneticButton>
          </div>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className={cn('grid h-11 w-11 place-items-center border border-line bg-surface/60 text-fg lg:hidden', anime ? 'border-white/15 bg-black' : 'rounded-xl')}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={open ? 'x' : 'menu'}
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                {open ? <X size={18} /> : <Menu size={18} />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            onKeyDown={onDialogKeyDown}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 -z-10 flex flex-col bg-bg/95 px-6 pb-10 pt-28 backdrop-blur-2xl lg:hidden"
          >
            <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-1/3 h-72 w-72 rounded-full bg-accent/20 blur-3xl" />
            <ul className="flex flex-col gap-1">
              {navItems.map((item, i) => (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  transition={{ delay: 0.05 + i * 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                >
                  <a
                    href={href(item.id)}
                    onClick={() => setOpen(false)}
                    className="flex items-baseline gap-4 py-2 font-display text-[clamp(2.25rem,11vw,3.5rem)] font-semibold tracking-tight text-fg"
                  >
                    <span className={cn('font-mono text-xs', anime ? 'text-[#FF2D3D]' : 'text-muted')}>{String(i + 1).padStart(2, '0')}</span>
                    <span className={cn(anime && 'font-bold uppercase [text-shadow:3px_3px_0_#FF2D3D]')}>{item.label}</span>
                  </a>
                </motion.li>
              ))}
            </ul>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mt-auto font-mono text-xs text-fg-2"
            >
              <a href={`mailto:${profile.email}`} className="link-underline">
                {profile.email}
              </a>
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
