import type { ContributionDay, Contributions } from '@/lib/github'
import { cn } from '@/lib/utils'

/* GitHub's contribution calendar, redrawn in the page's own palette: one column per week,
   one cell per day, shaded by GitHub's level (0–4). Shades use --accent, so it follows the theme.
   `pro`: the professional page's card. `anime`: the crazy side's "training log" (square cells, red glow). */

type Variant = 'pro' | 'anime'

const COPY: Record<Variant, { kicker: string; unit: string; active: string; best: string; link: string }> = {
  pro: { kicker: 'Activity · last 12 months', unit: 'contributions', active: 'Active days', best: 'Best day', link: 'View on GitHub' },
  anime: { kicker: '修行記録 · Training log · last 12 months', unit: 'contributions', active: 'Days trained', best: 'Best day', link: 'Open the full log' },
}

const SHADES = ['bg-fg/[0.07]', 'bg-accent/25', 'bg-accent/50', 'bg-accent/75', 'bg-accent']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const weekday = (iso: string) => new Date(`${iso}T00:00:00Z`).getUTCDay() // 0 = Sunday
const label = (d: ContributionDay) => {
  const date = new Date(`${d.date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
  return `${d.count === 0 ? 'No' : d.count} contribution${d.count === 1 ? '' : 's'} on ${date}`
}

export function ContributionGraph({ data, profileUrl, variant = 'pro' }: { data: Contributions; profileUrl?: string; variant?: Variant }) {
  const anime = variant === 'anime'
  const t = COPY[variant]
  const cell = cn('h-[11px] w-[11px]', anime ? 'rounded-none' : 'rounded-[3px]')
  // Pad the first week so each column runs Sunday → Saturday.
  const cells: (ContributionDay | null)[] = [...Array.from({ length: weekday(data.days[0]!.date) }, () => null), ...data.days]
  const weeks: (ContributionDay | null)[][] = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))

  // A month label sits over the first week that contains the 1st of that month.
  const monthAt = weeks.map((w) => {
    const first = w.find((d) => d && d.date.endsWith('-01'))
    return first ? MONTHS[Number(first.date.slice(5, 7)) - 1] : ''
  })

  const activeDays = data.days.filter((d) => d.count > 0).length
  const best = data.days.reduce((m, d) => Math.max(m, d.count), 0)

  return (
    <div className={anime ? 'anime-mission relative overflow-hidden p-6 pl-7 sm:p-7 sm:pl-8' : 'rounded-2xl border border-fg/10 bg-(--pro-card) p-6 sm:p-7'}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className={cn('font-mono text-[10px] uppercase tracking-[0.25em]', anime ? 'text-accent' : 'text-fg/45')}>{t.kicker}</p>
          <p className={cn('mt-2 font-display text-3xl font-bold tracking-[-0.03em]', anime && 'uppercase [text-shadow:3px_3px_0_var(--accent)]')}>
            {data.total.toLocaleString('en-US')}
            <span className={cn('ml-2 text-base font-medium text-fg-2', anime && 'font-mono text-xs tracking-[0.2em] [text-shadow:none]')}>{t.unit}</span>
          </p>
        </div>
        <dl className="flex gap-6 font-mono text-[11px] text-fg/55">
          <div>
            <dt className="uppercase tracking-[0.2em] text-fg/40">{t.active}</dt>
            <dd className="mt-1 text-sm font-semibold text-fg">{activeDays}</dd>
          </div>
          <div>
            <dt className="uppercase tracking-[0.2em] text-fg/40">{t.best}</dt>
            <dd className="mt-1 text-sm font-semibold text-fg">{best}</dd>
          </div>
        </dl>
      </div>

      {/* Scrolls sideways on small screens; the newest weeks are on the right. */}
      <div className="mt-6 overflow-x-auto pb-1 [direction:rtl]">
        <div className="inline-block [direction:ltr]">
          <div aria-hidden="true" className="mb-1.5 flex gap-[3px] font-mono text-[10px] text-fg/45">
            {monthAt.map((m, i) => (
              <span key={i} className="w-[11px] shrink-0 overflow-visible whitespace-nowrap">
                {m}
              </span>
            ))}
          </div>
          <div role="img" aria-label={`${data.total} GitHub contributions in the last year`} className="flex gap-[3px]">
            {weeks.map((w, i) => (
              <div key={i} className="flex flex-col gap-[3px]">
                {w.map((d, j) =>
                  d ? <span key={d.date} title={label(d)} className={cn(cell, SHADES[d.level], anime && d.level === 4 && 'shadow-[0_0_8px_var(--accent)]')} /> : <span key={`pad-${j}`} className="h-[11px] w-[11px]" />,
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] text-fg/45">
        {profileUrl ? (
          <a href={profileUrl} target="_blank" rel="noopener noreferrer" className="link-underline hover:text-fg">
            {t.link}
          </a>
        ) : (
          <span />
        )}
        <span className="flex items-center gap-1.5" aria-hidden="true">
          Less
          {SHADES.map((s) => (
            <span key={s} className={cn(cell, s)} />
          ))}
          More
        </span>
      </div>
    </div>
  )
}
