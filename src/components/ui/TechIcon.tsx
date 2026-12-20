import {
  Boxes,
  Braces,
  Cable,
  Cloud,
  Database,
  KeyRound,
  Layers,
  LayoutGrid,
  Network,
  Radar,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react'
import {
  siApachekafka,
  siApachemaven,
  siDocker,
  siGit,
  siGithubactions,
  siHibernate,
  siJsonwebtokens,
  siKubernetes,
  siMongodb,
  siMysql,
  siNextdotjs,
  siOpenapiinitiative,
  siOpenjdk,
  siPostman,
  siReact,
  siRedux,
  siSpringboot,
  siSpringsecurity,
  siTailwindcss,
  siTypescript,
  type SimpleIcon,
} from 'simple-icons'
import { cn } from '@/lib/utils'

/* Logos for the tech names used across the site (skills, project stacks, roles).
   Brand marks come from Simple Icons. Java and Oracle have no mark there (their owners asked
   for removal), so Java uses the OpenJDK mark and the rest fall back to a neutral Lucide icon. */

const BRANDS: Record<string, SimpleIcon> = {
  java: siOpenjdk,
  'spring boot': siSpringboot,
  'spring security': siSpringsecurity,
  mysql: siMysql,
  mongodb: siMongodb,
  'hibernate / jpa': siHibernate,
  hibernate: siHibernate,
  react: siReact,
  redux: siRedux,
  'next.js': siNextdotjs,
  typescript: siTypescript,
  'tailwind css': siTailwindcss,
  git: siGit,
  'github actions': siGithubactions,
  docker: siDocker,
  kubernetes: siKubernetes,
  postman: siPostman,
  'apache kafka': siApachekafka,
  kafka: siApachekafka,
  jwt: siJsonwebtokens,
  openapi: siOpenapiinitiative,
  maven: siApachemaven,
}

const GENERIC: Record<string, LucideIcon> = {
  sql: Database,
  oracle: Database,
  'oracle database': Database,
  aws: Cloud,
  jpa: Layers,
  rest: Braces,
  'rest apis': Braces,
  microservices: Boxes,
  authentication: KeyRound,
  authorization: ShieldCheck,
  'api gateway': Network,
  eureka: Radar,
  'feign clients': Cable,
  'clean architecture': Layers,
  mvc: LayoutGrid,
}

/** Very dark brand colours (OpenJDK, Next.js, JWT, Kafka) would vanish on dark backgrounds: use the text colour instead. */
function brandColor(hex: string) {
  const n = parseInt(hex, 16)
  const lum = (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255
  return lum < 0.3 ? 'currentColor' : `#${hex}`
}

/**
 * `brand`: the logo in its own colour. `mono`: the logo in the current text colour (for the anime side's red-on-black chips).
 * Returns nothing for names without an icon.
 */
export function TechIcon({ name, tone = 'brand', size = 14, className }: { name: string; tone?: 'brand' | 'mono'; size?: number; className?: string }) {
  const key = name.trim().toLowerCase()
  const brand = BRANDS[key]
  if (brand) {
    return (
      <svg aria-hidden="true" role="img" viewBox="0 0 24 24" width={size} height={size} className={cn('shrink-0', className)} fill={tone === 'mono' ? 'currentColor' : brandColor(brand.hex)}>
        <path d={brand.path} />
      </svg>
    )
  }
  const Icon = GENERIC[key]
  return Icon ? <Icon aria-hidden="true" size={size} strokeWidth={2} className={cn('shrink-0 opacity-70', className)} /> : null
}

/** A tech name with its logo in front, for use inside existing pills and chips. */
export function TechLabel({ name, tone, size, className }: { name: string; tone?: 'brand' | 'mono'; size?: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5', className)}>
      <TechIcon name={name} tone={tone} size={size} />
      {name}
    </span>
  )
}
