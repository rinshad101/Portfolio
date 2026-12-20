import 'server-only'
import type { GitHubRepo } from '@/types'

interface ApiRepo {
  name: string
  description: string | null
  html_url: string
  language: string | null
  stargazers_count: number
  forks_count: number
  topics?: string[]
  fork: boolean
  archived: boolean
}

export type RepoResult =
  | { status: 'ok'; repos: GitHubRepo[] }
  | { status: 'unconfigured' }
  | { status: 'error'; reason: 'rate-limited' | 'not-found' | 'network' }

/**
 * Fetches public, non-fork repositories on the server (cached for an hour), so visitors
 * never hit GitHub's rate limits directly. Any failure falls back gracefully.
 */
export async function getRepos(username: string, limit = 6): Promise<RepoResult> {
  if (!username) return { status: 'unconfigured' }
  try {
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'portfolio-site',
    }
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`

    const res = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=30&type=owner`,
      { headers, next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) },
    )
    if (res.status === 403 || res.status === 429) return { status: 'error', reason: 'rate-limited' }
    if (res.status === 404) return { status: 'error', reason: 'not-found' }
    if (!res.ok) return { status: 'error', reason: 'network' }

    const data = (await res.json()) as ApiRepo[]
    const repos = data
      .filter((r) => !r.fork && !r.archived)
      .sort((a, b) => b.stargazers_count - a.stargazers_count)
      .slice(0, limit)
      .map((r) => ({
        name: r.name,
        description: r.description,
        url: r.html_url,
        language: r.language,
        stars: r.stargazers_count,
        forks: r.forks_count,
        topics: (r.topics ?? []).slice(0, 4),
      }))
    return { status: 'ok', repos }
  } catch {
    return { status: 'error', reason: 'network' }
  }
}

export interface ContributionDay {
  date: string
  /** GitHub's own shade, 0 (none) to 4 (most). */
  level: 0 | 1 | 2 | 3 | 4
  count: number
}

export interface Contributions {
  total: number
  days: ContributionDay[]
}

/**
 * The public contribution calendar from the user's GitHub profile (last 12 months).
 * GitHub serves it as an HTML fragment, so this reads the cells' date/level and their tooltips.
 * Cached for an hour; returns null on any failure so the section can simply hide the graph.
 */
export async function getContributions(username: string): Promise<Contributions | null> {
  if (!username) return null
  try {
    const res = await fetch(`https://github.com/users/${encodeURIComponent(username)}/contributions`, {
      headers: { 'User-Agent': 'portfolio-site', Accept: 'text/html' },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) return null
    const html = await res.text()

    // Tooltip text per cell id: "No contributions on …" / "5 contributions on …"
    const counts = new Map<string, number>()
    for (const m of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
      const n = /^(\d+) contribution/.exec(m[2]!.trim())
      counts.set(m[1]!, n ? Number(n[1]) : 0)
    }

    const days: ContributionDay[] = []
    for (const m of html.matchAll(/<td\b[^>]*\bdata-date="(\d{4}-\d{2}-\d{2})"[^>]*>/g)) {
      const tag = m[0]
      const level = Number(/\bdata-level="(\d)"/.exec(tag)?.[1] ?? 0)
      const id = /\bid="([^"]+)"/.exec(tag)?.[1]
      days.push({
        date: m[1]!,
        level: Math.min(4, Math.max(0, level)) as ContributionDay['level'],
        count: id ? (counts.get(id) ?? 0) : 0,
      })
    }
    if (days.length === 0) return null
    days.sort((a, b) => a.date.localeCompare(b.date))

    const totalMatch = /([\d,]+)\s+contributions?\s+in the last year/i.exec(html)
    const total = totalMatch ? Number(totalMatch[1]!.replace(/,/g, '')) : days.reduce((s, d) => s + d.count, 0)
    return { total, days }
  } catch {
    return null
  }
}
