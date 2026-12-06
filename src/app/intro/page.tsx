import type { Metadata } from 'next'
import { AnimeOpening } from '@/components/sections/AnimeOpening'
import { profile } from '@/data/profile'

export const metadata: Metadata = {
  title: 'Crazy Intro',
  description: `The crazy intro — an anime-style opening for ${profile.name} — ${profile.headline}.`,
  alternates: { canonical: '/intro' },
}

export default function IntroPage() {
  return <AnimeOpening />
}
