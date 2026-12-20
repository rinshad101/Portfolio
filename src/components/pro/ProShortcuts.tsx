'use client'

import { Keyboard, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

/* Design-tool style single-key shortcuts for the professional page.
   Letters jump to sections, Shift + D flips Dev mode (handled by DevModeToggle), ? opens this sheet. */

const JUMPS: { key: string; id: string; label: string }[] = [
  { key: 'A', id: 'about', label: 'About' },
  { key: 'W', id: 'work', label: 'Work' },
  { key: 'S', id: 'skills', label: 'Skills' },
  { key: 'E', id: 'experience', label: 'Experience' },
  { key: 'G', id: 'github', label: 'Open source' },
  { key: 'C', id: 'contact', label: 'Contact' },
]

const isTyping = (t: EventTarget | null) => {
  const el = t as HTMLElement | null
  return Boolean(el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)))
}

function Kbd({ children }: { children: string }) {
  return <kbd className="inline-grid min-w-7 place-items-center rounded-md border border-fg/20 bg-(--pro-sunk) px-1.5 py-0.5 font-mono text-[11px] font-semibold text-fg shadow-[0_2px_0_rgb(var(--shadow-rgb)/0.25)]">{children}</kbd>
}

export function ProShortcuts() {
  const [open, setOpen] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)

  const jump = useCallback((id: string) => {
    const el = document.getElementById(id)
    if (!el) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
    history.replaceState(null, '', `#${id}`)
  }, [])

  const close = useCallback(() => {
    setOpen(false)
    returnFocus.current?.focus()
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return
      if (e.key === '?') {
        e.preventDefault()
        returnFocus.current = document.activeElement as HTMLElement | null
        setOpen((o) => !o)
        return
      }
      if (e.key === 'Escape') {
        setOpen(false)
        return
      }
      if (e.shiftKey) return // Shift + letter is reserved (Shift + D = Dev mode)
      const hit = JUMPS.find((j) => j.key.toLowerCase() === e.key.toLowerCase())
      if (hit && document.getElementById(hit.id)) {
        e.preventDefault()
        setOpen(false)
        jump(hit.id)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [jump])

  useEffect(() => {
    if (open) closeRef.current?.focus()
  }, [open])

  const available = JUMPS.filter((j) => typeof document === 'undefined' || document.getElementById(j.id))

  return (
    <>
      <button
        type="button"
        onClick={() => {
          returnFocus.current = document.activeElement as HTMLElement | null
          setOpen(true)
        }}
        className="hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-fg/40 transition-colors hover:text-fg sm:inline-flex"
      >
        <Keyboard size={13} />
        Press <Kbd>?</Kbd> for shortcuts
      </button>

      {open && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-black/30 p-4 backdrop-blur-sm" onClick={close}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="shortcuts-title"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key === 'Tab') {
                e.preventDefault()
                closeRef.current?.focus()
              }
            }}
            className="pro-scope w-full max-w-sm rounded-2xl border border-fg/10 bg-(--pro-card) p-6 text-fg shadow-[0_40px_100px_-30px_rgb(0_0_0/0.6)]"
          >
            <div className="flex items-center justify-between">
              <h2 id="shortcuts-title" className="font-display text-xl font-bold tracking-tight">
                Keyboard shortcuts
              </h2>
              <button ref={closeRef} type="button" onClick={close} aria-label="Close shortcuts" className="grid h-9 w-9 place-items-center rounded-lg text-fg/50 hover:bg-fg/5 hover:text-fg">
                <X size={16} />
              </button>
            </div>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.25em] text-fg/45">Jump to</p>
            <ul className="mt-3 divide-y divide-fg/10">
              {available.map((j) => (
                <li key={j.key} className="flex items-center justify-between py-2 text-sm">
                  {j.label}
                  <Kbd>{j.key}</Kbd>
                </li>
              ))}
            </ul>
            <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.25em] text-fg/45">View</p>
            <ul className="mt-3 divide-y divide-fg/10">
              <li className="flex items-center justify-between py-2 text-sm">
                Design / Dev mode
                <span className="flex gap-1">
                  <Kbd>⇧</Kbd>
                  <Kbd>D</Kbd>
                </span>
              </li>
              <li className="flex items-center justify-between py-2 text-sm">
                Show / hide this list
                <Kbd>?</Kbd>
              </li>
            </ul>
          </div>
        </div>
      )}
    </>
  )
}
