'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { CRAZY_PATH } from '@/data/profile'

/* Captain Kuro: a small original mascot that walks along the bottom edge of the crazy side.
   Purely decorative (hidden from screen readers). Hovering makes him stop; clicking makes him hop and say hello. */

const PET_W = 60
const SPEED = 46 // px per second
/** Room kept free on the right for the back-to-top button. */
const RIGHT_GAP = 96

/** The crazy pages the pet lives on (not the intro video). */
const showsPet = (pathname: string) => pathname === CRAZY_PATH || pathname.startsWith('/projects/')

export function CrazyPet() {
  const pathname = usePathname()
  if (!showsPet(pathname)) return null
  return <Pet />
}

function Pet() {
  const petRef = useRef<HTMLDivElement>(null)
  const [cheer, setCheer] = useState(0)
  const [hover, setHover] = useState(false)
  const holdRef = useRef(false)

  useEffect(() => {
    holdRef.current = hover || cheer > 0
  }, [hover, cheer])

  // A click makes him hop and wave for a moment.
  useEffect(() => {
    if (!cheer) return
    const t = window.setTimeout(() => setCheer(0), 1400)
    return () => window.clearTimeout(t)
  }, [cheer])

  // Walk back and forth with the odd rest. Moves the element directly, so React doesn't re-render each frame.
  useEffect(() => {
    const el = petRef.current
    if (!el) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let x = 24
    let dir = 1
    let restFor = 0
    let walkFor = 4 + Math.random() * 5
    let prev = performance.now()
    let raf = 0
    const place = (walking: boolean) => {
      el.style.transform = `translateX(${x}px)`
      el.dataset.dir = dir > 0 ? 'right' : 'left'
      el.dataset.walking = walking ? 'on' : 'off'
    }
    if (reduced) {
      place(false)
      return
    }
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000)
      prev = now
      const max = Math.max(24, window.innerWidth - PET_W - RIGHT_GAP)
      if (holdRef.current) {
        place(false)
      } else if (restFor > 0) {
        restFor -= dt
        place(false)
      } else {
        x += dir * SPEED * dt
        if (x <= 12 || x >= max) {
          x = Math.min(max, Math.max(12, x))
          dir *= -1
        }
        walkFor -= dt
        if (walkFor <= 0) {
          restFor = 1.5 + Math.random() * 2.5
          walkFor = 4 + Math.random() * 6
          if (Math.random() < 0.4) dir *= -1
        }
        place(true)
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div
      ref={petRef}
      aria-hidden="true"
      onClick={() => setCheer((c) => c + 1)}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      data-dir="right"
      data-walking="off"
      data-cheer={cheer ? 'on' : undefined}
      className="crazy-pet fixed bottom-0 left-0 z-40 block"
      style={{ width: PET_W, transform: 'translateX(24px)' }}
    >
      <span
        className={`pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap bg-white px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.15em] text-black transition-all duration-200 [clip-path:polygon(6px_0,100%_0,calc(100%-6px)_100%,0_100%)] ${hover || cheer ? 'opacity-100' : 'translate-y-1 opacity-0'}`}
      >
        {cheer ? 'Ahoy! ⚓' : 'ヨーソロー!'}
      </span>
      <PetSvg key={cheer} />
    </div>
  )
}

/** Captain Kuro: a black fox-bot in a tricorn hat, an eyepatch and a red captain's coat. Original artwork. */
function PetSvg() {
  return (
    <svg viewBox="0 0 60 50" width="60" height="50" aria-hidden="true" className="crazy-pet__body block overflow-visible">
      <g className="crazy-pet__swagger">
        {/* tail */}
        <path className="crazy-pet__tail" d="M12 34 C3 32 2 21 8 18 C7 24 10 29 16 30 Z" fill="#0B0B0F" stroke="#FF2D3D" strokeWidth="1.4" />
        {/* legs (boots) */}
        <rect className="crazy-pet__leg crazy-pet__leg--a" x="19" y="39" width="4.5" height="9" rx="2" fill="#0B0B0F" stroke="#FF2D3D" strokeWidth="1" />
        <rect className="crazy-pet__leg crazy-pet__leg--b" x="26" y="39" width="4.5" height="9" rx="2" fill="#0B0B0F" stroke="#FF2D3D" strokeWidth="1" />
        <rect className="crazy-pet__leg crazy-pet__leg--a" x="34" y="39" width="4.5" height="9" rx="2" fill="#0B0B0F" stroke="#FF2D3D" strokeWidth="1" />
        <rect className="crazy-pet__leg crazy-pet__leg--b" x="41" y="39" width="4.5" height="9" rx="2" fill="#0B0B0F" stroke="#FF2D3D" strokeWidth="1" />
        {/* coat tails flapping behind */}
        <path className="crazy-pet__scarf" d="M16 33 L9 45 L15 42 L18 46 L21 36 Z" fill="#C8102E" />
        {/* captain's coat */}
        <path d="M14 30 Q14 25 20 25 H43 Q49 25 49 31 V41 H14 Z" fill="#FF2D3D" />
        <rect x="14" y="34" width="35" height="2.6" fill="#0B0B0F" />
        <rect x="38" y="33.6" width="4" height="3.4" rx="0.6" fill="none" stroke="#fff" strokeWidth="0.9" />
        <circle cx="45" cy="29" r="1" fill="#fff" />
        <circle cx="45" cy="39" r="1" fill="#fff" />
        {/* epaulette */}
        <path d="M40 25.5 h7 l-1 2.4 h-5 Z" fill="#fff" />
        <path d="M41 27.9 v1.6 M43 27.9 v1.6 M45 27.9 v1.6" stroke="#fff" strokeWidth="0.8" />
        {/* head */}
        <g className="crazy-pet__head">
          <rect x="35" y="12" width="22" height="18" rx="8" fill="#0B0B0F" stroke="#FF2D3D" strokeWidth="1.5" />
          <rect className="crazy-pet__eye" x="41" y="18" width="3" height="5" rx="1.5" fill="#fff" />
          {/* eyepatch and strap */}
          <path d="M36 15.5 L56.5 21" stroke="#FF2D3D" strokeWidth="1" />
          <path d="M47.5 17.5 h6 v4 q-3 3 -6 0 Z" fill="#FF2D3D" />
          <path d="M47 25.5 q2 1.4 4 0" stroke="#fff" strokeWidth="1.1" fill="none" strokeLinecap="round" />
          {/* tricorn hat */}
          <path d="M31 13 Q46 6 61 13 Q46 16.5 31 13 Z" fill="#0B0B0F" stroke="#FF2D3D" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M37 12 Q38 3 46 2.5 Q54 3 55 12 Z" fill="#0B0B0F" stroke="#FF2D3D" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M37.6 10 Q46 7.6 54.4 10" stroke="#FF2D3D" strokeWidth="1.6" fill="none" />
          <path d="M44 4.8 l4 3.6 M48 4.8 l-4 3.6" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  )
}

