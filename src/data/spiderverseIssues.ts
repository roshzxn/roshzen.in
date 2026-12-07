export type IssueId = 'origin' | 'arsenal' | 'projects' | 'timeline' | 'signal'

export type ViewMode = 'spread' | 'scroll'

export type DimensionKey = 'spiderverse' | 'gwen' | '2099'

export interface ComicIssueMeta {
  id: IssueId
  number: string
  shortLabel: string
  title: string
  subtitle: string
  anchor: string
}

export const COMIC_ISSUES: ComicIssueMeta[] = [
  {
    id: 'origin',
    number: '01',
    shortLabel: 'Origin',
    title: 'COVER & ORIGIN',
    subtitle: 'Identity, Manifesto & Core Principles',
    anchor: '#home',
  },
  {
    id: 'arsenal',
    number: '02',
    shortLabel: 'Arsenal',
    title: 'TECH ARSENAL',
    subtitle: 'Stack Matrix & Capabilities',
    anchor: '#skills',
  },
  {
    id: 'projects',
    number: '03',
    shortLabel: 'Case Files',
    title: 'CASE FILES',
    subtitle: 'Shipped Builds & Interactive Dossiers',
    anchor: '#projects',
  },
  {
    id: 'timeline',
    number: '04',
    shortLabel: 'Timeline',
    title: 'MULTIVERSE LOG',
    subtitle: 'Growth Storyboard & Verified Credentials',
    anchor: '#journey',
  },
  {
    id: 'signal',
    number: '05',
    shortLabel: 'Signal',
    title: 'SIGNAL HQ',
    subtitle: 'Direct Comms & Collaboration Uplink',
    anchor: '#contact',
  },
]

export const SPIDERVERSE_DIMENSIONS: DimensionKey[] = ['spiderverse', 'gwen', '2099']

export const SERVICE_TO_PROJECT_TYPE: Record<string, string> = {
  'Portfolio Websites': 'Portfolio website',
  Websites: 'Web Applications',
  'Link-in-Bio Pages': 'Creative design idea',
  'React Landing Pages': 'React app idea',
  'Student Project Websites': 'Student project',
  'Simple App UI Concepts': 'Creative design idea',
}
