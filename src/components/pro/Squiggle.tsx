'use client'

import { motion } from 'motion/react'

/** Hand-drawn accent underline that draws itself in when it scrolls into view. */
export function Squiggle({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 300 20" preserveAspectRatio="none" className={className}>
      <motion.path
        d="M3 13 C 40 3, 70 19, 110 10 S 180 2, 220 11 S 280 15, 297 7"
        fill="none"
        stroke="var(--accent)"
        strokeWidth="5"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, margin: '0px 0px -10% 0px' }}
        transition={{ duration: 1.1, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
      />
    </svg>
  )
}
