import { ImageResponse } from 'next/og'
import { profile } from '@/data/profile'

/* Social preview for /professional (LinkedIn, X, Slack…): the classic intro's look —
   light canvas, grid, the name in a selection frame with handles, purple annotation chips. */

export const alt = `${profile.name} — ${profile.role}. Portfolio: work, skills and experience.`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const ACCENT = '#8B5CF6'
const INK = '#0E0E11'
const FIRST = profile.name.split(/\s+/)[0] ?? profile.name
const STACK = (profile.snapshot.stack as string[]).join('  ·  ')

function Chip({ children, style }: { children: string; style?: React.CSSProperties }) {
  return (
    <div
      style={{
        display: 'flex',
        background: ACCENT,
        color: 'white',
        fontSize: 18,
        padding: '5px 10px',
        borderRadius: 5,
        fontFamily: 'monospace',
        ...style,
      }}
    >
      {children}
    </div>
  )
}

const HANDLES: [number, number][] = [
  [0, 0],
  [50, 0],
  [100, 0],
  [0, 50],
  [100, 50],
  [0, 100],
  [50, 100],
  [100, 100],
]

export default function ProfessionalOgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px 72px',
          backgroundColor: '#ECECEF',
          backgroundImage: 'linear-gradient(rgba(14,14,17,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(14,14,17,0.07) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          color: INK,
          fontFamily: 'sans-serif',
        }}
      >
        {/* Canvas chrome */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 18, letterSpacing: 4, color: 'rgba(14,14,17,0.45)', fontFamily: 'monospace' }}>
          <span>FRAME — PORTFOLIO</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'rgba(14,14,17,0.7)', letterSpacing: 1 }}>
            <div style={{ width: 12, height: 12, borderRadius: 12, background: '#16A34A' }} />
            {profile.availability.label}
          </div>
        </div>

        {/* Name in a selection frame */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', position: 'relative', padding: '6px 34px 14px 30px', border: `2px solid ${ACCENT}`, marginTop: 30 }}>
            {HANDLES.map(([x, y]) => (
              <div
                key={`${x}-${y}`}
                style={{
                  position: 'absolute',
                  left: `${x}%`,
                  top: `${y}%`,
                  width: 14,
                  height: 14,
                  marginLeft: -7,
                  marginTop: -7,
                  background: 'white',
                  border: `2px solid ${ACCENT}`,
                }}
              />
            ))}
            <Chip style={{ position: 'absolute', top: -44, left: -2 }}>{'<h1> · Name'}</Chip>
            <div style={{ display: 'flex', fontSize: 190, fontWeight: 800, letterSpacing: -10, lineHeight: 1 }}>
              {FIRST}
              <span style={{ color: ACCENT }}>.</span>
            </div>
          </div>

          <div style={{ display: 'flex', marginTop: 40, fontSize: 34, fontWeight: 700, letterSpacing: 6 }}>{profile.role.toUpperCase()}</div>
          <div style={{ display: 'flex', marginTop: 14, fontSize: 22, letterSpacing: 3, color: 'rgba(14,14,17,0.55)', fontFamily: 'monospace' }}>{STACK.toUpperCase()}</div>
        </div>

        {/* Footer: location + multiplayer cursor */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 24, color: 'rgba(14,14,17,0.6)' }}>
            <span>{profile.name}</span>
            <span style={{ color: 'rgba(14,14,17,0.3)' }}>/</span>
            <span>{profile.location}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 4 }}>
            <svg width="34" height="34" viewBox="0 0 18 18">
              <path d="M2 1l13 7-6 1.5L6.5 16z" fill={ACCENT} stroke="white" strokeWidth="1.2" />
            </svg>
            <Chip style={{ marginTop: 24 }}>{FIRST}</Chip>
          </div>
        </div>
      </div>
    ),
    size,
  )
}
