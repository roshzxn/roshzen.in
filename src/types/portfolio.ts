import type { LucideIcon } from 'lucide-react'

export interface NavLink {
  label: string
  href: string
}

export interface HeroStat {
  label: string
  value: string
}

export interface SkillGroup {
  title: string
  icon: LucideIcon
  skills: string[]
  category?: 'engineering' | 'media'
  subtitle?: string
}

export interface Principle {
  label: string
  icon: LucideIcon
}

export interface Project {
  id?: string | number
  title: string
  idea: string
  stack: string[]
  features: string[]
  github?: string
  live?: string
  releaseTag?: string
  apkUrl?: string
  apkSizeMb?: number
  releaseDownloads?: number
  is_active?: boolean
  is_custom?: boolean
  position?: number
  category?: 'Web App' | 'Frontend' | 'Tool' | 'Full Stack' | 'Learning'
  featured?: boolean
}

export interface Certificate {
  id: string | number
  title: string
  issuer: string
  issue_date?: string
  credential_id?: string
  verification_url?: string
  description?: string
  skills_covered?: string[]
  is_active?: boolean
  position?: number
}

export interface CertificateItem {
  id?: string | number
  title: string
  issuer?: string
  date?: string
  issue_date?: string
  credentialId?: string
  credential_id?: string
  verifyUrl?: string
  verification_url?: string
  viewUrl?: string
  certificateImage?: string
  about?: string
  description?: string
  skills?: string[]
  skills_covered?: string[]
  featured?: boolean
  is_active?: boolean
  position?: number
}

export interface JourneyItem {
  title: string
  text: string
  icon: LucideIcon
}

export interface ServiceItem {
  title: string
  text: string
  icon: LucideIcon
  description?: string
  points?: string[]
  stack?: string[]
  contactProjectType?: string
  exampleProjectId?: string
  visualKey?:
    | 'portfolio'
    | 'websites'
    | 'links'
    | 'landing'
    | 'student'
    | 'app-ui'
    | 'video'
    | 'broadcast'
}

export interface SocialLink {
  label: string
  href: string
  icon: LucideIcon
  handle: string
}

export interface ThemePalette {
  accent: string
  accentRgb: string
  glowRgb: string
  lightRgb: string
  bgSolid: string
  cardBg: string
  nodeBg: string
  shades: Record<number, string>
  menuColors: string[]
}
