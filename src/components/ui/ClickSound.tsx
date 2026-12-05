'use client'

import { useEffect } from 'react'
import { playClick } from '@/lib/sound'

const INTERACTIVE = 'a, button, [role="button"], [role="tab"], summary, label, input[type="checkbox"], input[type="radio"]'

/** Plays a soft tick on every mouse click: a crisper one on links and buttons, a lighter one elsewhere. */
export function ClickSound() {
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      // Mouse (and pen) clicks only — taps on phones stay silent.
      if (e.button !== 0 || e.pointerType === 'touch') return
      const target = e.target instanceof Element ? e.target : null
      playClick(Boolean(target?.closest(INTERACTIVE)))
    }
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    return () => window.removeEventListener('pointerdown', onPointerDown)
  }, [])
  return null
}
