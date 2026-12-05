import type { Metadata } from 'next'
import { About } from '@/components/sections/About'
import { Contact } from '@/components/sections/Contact'
import { Experience } from '@/components/sections/Experience'
import { GitHub } from '@/components/sections/GitHub'
import { Projects } from '@/components/sections/Projects'
import { Skills } from '@/components/sections/Skills'
import { profile } from '@/data/profile'

export const metadata: Metadata = {
  title: { absolute: 'Rinshad Portfolio' },
  description: `Projects, skills and experience of ${profile.name} — ${profile.headline}.`,
  alternates: { canonical: '/work' },
}

export default function WorkPage() {
  return (
    <>
      {/* About opens the page and holds its h1 */}
      <About />
      <Projects />
      <Skills />
      <Experience />
      <GitHub />
      <Contact />
    </>
  )
}
