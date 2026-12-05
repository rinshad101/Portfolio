'use client'

import { useInView, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'

const GLYPHS = '!<>-_\\/[]{}—=+*^?#01ABCDEFXYZ'

/**
 * Text that "decodes" from random glyphs into the real string — once when it scrolls into view,
 * and again on hover. Renders the final text on the server and for reduced motion.
 */
export function ScrambleText({
  text,
  className,
  duration = 700,
  hover = true,
}: {
  text: string
  className?: string
  duration?: number
  hover?: boolean
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const frame = useRef<number | null>(null)
  const [display, setDisplay] = useState(text)
  const inView = useInView(ref, { once: true, margin: '-10%' })
  const reduced = useReducedMotion()

  const run = useCallback(() => {
    if (reduced) return
    if (frame.current) cancelAnimationFrame(frame.current)
    const start = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration)
      const revealed = Math.floor(p * text.length)
      setDisplay(
        text
          .split('')
          .map((ch, i) => (ch === ' ' || i < revealed ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
          .join(''),
      )
      if (p < 1) frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }, [duration, reduced, text])

  useEffect(() => {
    if (inView) run()
  }, [inView, run])

  useEffect(() => () => {
    if (frame.current) cancelAnimationFrame(frame.current)
  }, [])

  return (
    <span ref={ref} className={className} onPointerEnter={hover ? run : undefined}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{display}</span>
    </span>
  )
}
