'use client'

import { Check, Code2, Copy, PenTool } from 'lucide-react'
import { Fragment, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import type { ProjectDev } from '@/types'

/* Dev mode for the professional page, borrowed from design tools: flip from Design to Dev
   and every project frame turns into the code behind it (endpoint, request, response, source).
   The mode lives on <html data-dev> so CSS can swap the views without a re-render, and is kept
   for the browser session. Shift + D toggles it, the same shortcut Figma uses. */

const KEY = 'btc-dev-mode'

const subscribe = (onChange: () => void) => {
  const mo = new MutationObserver(onChange)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-dev'] })
  return () => mo.disconnect()
}
const isDev = () => document.documentElement.dataset.dev === 'on'

function setDev(on: boolean) {
  const root = document.documentElement
  if (on) root.dataset.dev = 'on'
  else delete root.dataset.dev
  try {
    sessionStorage.setItem(KEY, on ? '1' : '0')
  } catch {
    /* storage unavailable: the mode just won't persist */
  }
}

export function useDevMode() {
  return useSyncExternalStore(subscribe, isDev, () => false)
}

/** Design / Dev segmented switch. Also owns the Shift + D shortcut and clears the mode when leaving the page. */
export function DevModeToggle({ className }: { className?: string }) {
  const dev = useDevMode()

  useEffect(() => {
    try {
      if (sessionStorage.getItem(KEY) === '1') setDev(true)
    } catch {
      /* ignore */
    }
    const onKey = (e: KeyboardEvent) => {
      if (!e.shiftKey || e.key.toLowerCase() !== 'd' || e.ctrlKey || e.metaKey || e.altKey) return
      const t = e.target as HTMLElement | null
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return
      e.preventDefault()
      setDev(!isDev())
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      // Dev mode only means something on the professional pages.
      delete document.documentElement.dataset.dev
    }
  }, [])

  const option = (on: boolean, icon: ReactNode, label: string) => (
    <button
      type="button"
      role="radio"
      aria-checked={dev === on}
      onClick={() => setDev(on)}
      className={cn(
        'relative z-10 inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors duration-300',
        dev === on ? 'text-white' : 'text-fg/60 hover:text-fg',
      )}
    >
      {icon}
      {label}
    </button>
  )

  return (
    <div className={cn('inline-flex items-center gap-3', className)}>
      <div role="radiogroup" aria-label="View mode" className="relative inline-flex rounded-full border border-fg/15 bg-(--pro-card) p-1 shadow-[0_10px_30px_-18px_rgb(var(--shadow-rgb)/0.6)]">
        <span
          aria-hidden="true"
          className={cn(
            'absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-accent transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
            dev && 'translate-x-full',
          )}
        />
        {option(false, <PenTool size={13} />, 'Design')}
        {option(true, <Code2 size={13} />, 'Dev')}
      </div>
      <kbd className="hidden rounded border border-fg/15 bg-(--pro-card) px-1.5 py-0.5 font-mono text-[10px] text-fg/50 sm:inline">⇧ D</kbd>
    </div>
  )
}

/* ── A tiny highlighter: enough for short Java / TypeScript / JSON / HTTP snippets. ── */
const KEYWORDS =
  'public|private|protected|final|class|interface|extends|implements|return|new|static|void|throws|import|package|if|else|for|while|try|catch|export|function|const|let|async|await|true|false|null|select|from|where|and|group|by|order|as|count|sum|desc'

const TOKEN = new RegExp(
  [
    '(\\/\\/.*$)', // 1 comment
    '("(?:[^"\\\\]|\\\\.)*")(\\s*:)?', // 2 string, 3 key colon
    "('(?:[^'\\\\]|\\\\.)*'|`[^`]*`)", // 4 other strings
    '(@\\w+)', // 5 annotation
    `\\b(${KEYWORDS})\\b`, // 6 keyword
    '\\b(\\d+(?:\\.\\d+)?)\\b', // 7 number
    '\\b([A-Z][A-Za-z0-9]+)\\b', // 8 type
  ].join('|'),
  'gm',
)

function highlight(line: string): ReactNode[] {
  const out: ReactNode[] = []
  let last = 0
  let m: RegExpExecArray | null
  TOKEN.lastIndex = 0
  while ((m = TOKEN.exec(line))) {
    if (m.index > last) out.push(line.slice(last, m.index))
    const [text, comment, str, keyColon, str2, anno, kw, num, type] = m
    const k = m.index
    if (comment) out.push(<span key={k} className="text-white/35 italic">{comment}</span>)
    else if (str && keyColon) out.push(<Fragment key={k}><span className="text-sky-300">{str}</span>{keyColon}</Fragment>)
    else if (str || str2) out.push(<span key={k} className="text-emerald-300">{str ?? str2}</span>)
    else if (anno) out.push(<span key={k} className="text-amber-300">{anno}</span>)
    else if (kw) out.push(<span key={k} className="text-fuchsia-300">{kw}</span>)
    else if (num) out.push(<span key={k} className="text-orange-300">{num}</span>)
    else if (type) out.push(<span key={k} className="text-cyan-200">{type}</span>)
    else out.push(text)
    last = k + text.length
    if (text.length === 0) TOKEN.lastIndex++
  }
  if (last < line.length) out.push(line.slice(last))
  return out
}

function Code({ source }: { source: string }) {
  const lines = source.split('\n')
  return (
    <pre className="min-w-max font-mono text-[11px] leading-[1.65] text-white/85 sm:text-[12px]">
      {lines.map((l, i) => (
        <div key={i} className="flex">
          <span aria-hidden="true" className="w-8 shrink-0 select-none pr-3 text-right text-white/25">
            {i + 1}
          </span>
          <code>{highlight(l)}</code>
        </div>
      ))}
    </pre>
  )
}

const METHOD_COLOR: Record<ProjectDev['method'], string> = {
  GET: 'bg-emerald-400/15 text-emerald-300',
  POST: 'bg-sky-400/15 text-sky-300',
  PUT: 'bg-amber-400/15 text-amber-300',
  PATCH: 'bg-violet-400/15 text-violet-300',
  DELETE: 'bg-rose-400/15 text-rose-300',
}

type Tab = 'response' | 'request' | 'code'

/** IDE-style panel: the endpoint on top, then Response / Request / source tabs. Always dark, like an editor. */
export function DevPanel({ dev, className }: { dev: ProjectDev; className?: string }) {
  const [tab, setTab] = useState<Tab>('response')
  const [copied, setCopied] = useState(false)
  const tabs: { id: Tab; label: string }[] = [
    { id: 'response', label: 'Response' },
    ...(dev.request ? [{ id: 'request' as const, label: 'Request' }] : []),
    { id: 'code', label: dev.codeFile },
  ]
  const source = tab === 'code' ? dev.code : tab === 'request' ? (dev.request ?? '') : dev.response
  const ok = dev.status.startsWith('2')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(tab === 'code' || tab === 'request' ? source : `${dev.method} ${dev.path}`)
      setCopied(true)
      setTimeout(() => setCopied(false), 1400)
    } catch {
      /* clipboard blocked */
    }
  }

  return (
    <div className={cn('flex h-full flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0d0d12] text-white shadow-[0_30px_80px_-30px_rgb(0_0_0/0.7)]', className)}>
      {/* Endpoint bar */}
      <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2.5">
        <span className={cn('rounded px-1.5 py-0.5 font-mono text-[10px] font-bold', METHOD_COLOR[dev.method])}>{dev.method}</span>
        <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-white/80 sm:text-xs">{dev.path}</span>
        <span className={cn('shrink-0 font-mono text-[10px] font-semibold', ok ? 'text-emerald-300' : 'text-amber-300')}>● {dev.status}</span>
      </div>
      {/* Tabs */}
      <div role="tablist" aria-label="Dev details" className="flex items-center gap-1 border-b border-white/10 px-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={(e) => {
              // Cards are links: keep the click on the panel.
              e.preventDefault()
              e.stopPropagation()
              setTab(t.id)
            }}
            className={cn(
              'relative min-h-9 truncate px-2.5 font-mono text-[10px] transition-colors sm:text-[11px]',
              tab === t.id ? 'text-white' : 'text-white/45 hover:text-white/80',
            )}
          >
            {t.label}
            {tab === t.id && <span aria-hidden="true" className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-accent" />}
          </button>
        ))}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            void copy()
          }}
          aria-label={copied ? 'Copied' : 'Copy'}
          className="ml-auto grid h-8 w-8 shrink-0 place-items-center rounded text-white/45 transition-colors hover:bg-white/10 hover:text-white"
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}
        </button>
      </div>
      <div role="tabpanel" className="relative flex-1 overflow-auto py-3 pr-3">
        <Code source={source} />
      </div>
    </div>
  )
}

/** Renders the design view and, when the project has dev data, the dev view; CSS shows one of them. */
export function DesignDevSwap({ design, dev }: { design: ReactNode; dev?: ProjectDev }) {
  if (!dev) return <>{design}</>
  return (
    <>
      <div className="pro-view-design h-full">{design}</div>
      <div className="pro-view-dev h-full">
        <DevPanel dev={dev} />
      </div>
    </>
  )
}
