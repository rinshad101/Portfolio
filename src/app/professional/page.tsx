import type { Metadata } from 'next'
import { ProAbout } from '@/components/pro/ProAbout'
import { ProContact } from '@/components/pro/ProContact'
import { ProExperience } from '@/components/pro/ProExperience'
import { ProGitHub } from '@/components/pro/ProGitHub'
import { ProSkills } from '@/components/pro/ProSkills'
import { ProWork } from '@/components/pro/ProWork'
import { PRO_PATH, profile } from '@/data/profile'

export const metadata: Metadata = {
  title: { absolute: `${profile.name} — ${profile.role}` },
  description: `About, work, skills and experience of ${profile.name} — ${profile.headline}.`,
  alternates: { canonical: PRO_PATH },
}

/** The professional side's details page: it continues the classic intro's light, design-tool look. */
export default function ProfessionalPage() {
  return (
    <>
      {/* About opens the page and holds its h1 */}
      <ProAbout />
      <ProWork />
      <ProSkills />
      <ProExperience />
      <ProGitHub />
      <ProContact />
    </>
  )
}
