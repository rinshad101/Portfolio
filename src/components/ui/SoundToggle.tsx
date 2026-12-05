'use client'

import { Volume2, VolumeX } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { isSoundOn, setSoundOn, subscribeSound } from '@/lib/sound'

/** Nav button that mutes or unmutes the click sounds (remembered per visitor). */
export function SoundToggle() {
  const on = useSyncExternalStore(subscribeSound, isSoundOn, () => true)
  return (
    <button
      type="button"
      onClick={() => setSoundOn(!on)}
      aria-pressed={on}
      aria-label={on ? 'Mute click sounds' : 'Turn on click sounds'}
      title={on ? 'Mute click sounds' : 'Turn on click sounds'}
      className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-surface/60 text-fg transition-colors hover:border-accent/60 hover:text-accent"
    >
      {on ? <Volume2 size={17} /> : <VolumeX size={17} className="text-muted" />}
    </button>
  )
}
