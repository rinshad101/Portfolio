import { GlitchLogo } from '@/components/ui/GlitchLogo'

/** Shown while a page is being prepared during navigation (e.g. opening /work or a project). */
export default function Loading() {
  return (
    <div role="status" aria-live="polite" className="grid min-h-[100svh] place-items-center bg-bg">
      <div className="flex flex-col items-center gap-6">
        <span className="grid h-16 w-16 place-items-center rounded-2xl border border-line bg-surface/60">
          <GlitchLogo className="h-8 w-8" />
        </span>
        <span className="relative block h-px w-32 overflow-hidden bg-line">
          <span className="loading-sweep absolute inset-y-0 left-0 w-1/3 bg-accent" />
        </span>
        <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">
          Loading<span className="sr-only"> page</span>
        </span>
      </div>
    </div>
  )
}
