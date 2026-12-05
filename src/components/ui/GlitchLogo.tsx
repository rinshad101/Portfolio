import { useId } from 'react'
import { cn } from '@/lib/utils'

/** Bold geometric "R" in a 100×100 box (even-odd fill cuts out the bowl). */
export const R_PATH =
  'M22 14H58C74 14 84 24 84 38C84 50 77 58 66 61L86 86H63L45 63H42V86H22ZM42 30V48H57C63 48 66 44 66 39C66 34 63 30 57 30Z'

/**
 * The "Glitch R" mark: cyan and purple channel copies offset behind a white R,
 * with one horizontal slice knocked sideways. The channels flicker periodically
 * and on hover (see `.glitch-logo` in globals.css); static for reduced motion.
 */
export function GlitchLogo({ className, title }: { className?: string; title?: string }) {
  const clip = useId()
  return (
    <svg
      viewBox="0 0 100 100"
      className={cn('glitch-logo overflow-visible', className)}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <defs>
        <clipPath id={`${clip}-slice`}>
          <rect x="0" y="40" width="100" height="8" />
        </clipPath>
        <clipPath id={`${clip}-rest`}>
          <path d="M0 0H100V40H0ZM0 48H100V100H0Z" />
        </clipPath>
      </defs>
      <path className="glitch-logo__a" d={R_PATH} fill="var(--color-cyan, #67E8F9)" fillRule="evenodd" transform="translate(-5 0)" />
      <path className="glitch-logo__b" d={R_PATH} fill="var(--accent, #8B5CF6)" fillRule="evenodd" transform="translate(5 0)" />
      <path d={R_PATH} fill="var(--color-fg, #F5F7FF)" fillRule="evenodd" clipPath={`url(#${clip}-rest)`} />
      <path className="glitch-logo__slice" d={R_PATH} fill="var(--color-fg, #F5F7FF)" fillRule="evenodd" clipPath={`url(#${clip}-slice)`} transform="translate(7 0)" />
    </svg>
  )
}
