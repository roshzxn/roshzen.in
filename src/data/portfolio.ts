import {
  BadgeCheck,
  BookOpen,
  Brain,
  BriefcaseBusiness,
  Camera,
  CirclePlay,
  Code2,
  Database,
  Film,
  GitBranch,
  Globe2,
  GraduationCap,
  Image,
  Laptop,
  Layers3,
  Mail,
  MonitorSmartphone,
  Palette,
  Radio,
  Rocket,
  Terminal,
} from 'lucide-react'
import type {
  HeroStat,
  JourneyItem,
  NavLink,
  Principle,
  Project,
  ServiceItem,
  SkillGroup,
  SocialLink,
} from '../types/portfolio'

export const navLinks: NavLink[] = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Certificates', href: '#certificates' },
  { label: 'Journey', href: '#journey' },
  { label: 'Contact', href: '#contact' },
]

export const heroStats: HeroStat[] = [
  { label: 'Track', value: 'CSE Student' },
  { label: 'Engineering', value: 'React & Apps' },
  { label: 'Creative', value: 'Video & Photo' },
  { label: 'Broadcast', value: 'YT Live & OBS' },
]

export const profileHighlights: string[] = [
  'CSE student building real web and app ideas',
  'Frontend developer focused on React and clean UI',
  'Video & photo editor producing YouTube broadcasts',
]

export const skillGroups: SkillGroup[] = [
  {
    title: 'Frontend',
    icon: MonitorSmartphone,
    category: 'engineering',
    subtitle: 'Responsive interfaces, state & modern UI systems',
    skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Tailwind CSS'],
  },
  {
    title: 'Programming',
    icon: Terminal,
    category: 'engineering',
    subtitle: 'Core logic, scripting & CS fundamentals',
    skills: ['Python', 'Java Basics', 'C Basics'],
  },
  {
    title: 'Tools',
    icon: Laptop,
    category: 'engineering',
    subtitle: 'Workflow, version control & cloud deploys',
    skills: ['GitHub', 'VS Code', 'Ubuntu', 'Vercel'],
  },
  {
    title: 'Learning',
    icon: Brain,
    category: 'engineering',
    subtitle: 'Deepening product, data & mobile craft',
    skills: ['DBMS', 'React', 'App Development', 'UI/UX'],
  },
  {
    title: 'Video Editing',
    icon: Film,
    category: 'media',
    subtitle: 'Story-driven cuts, motion & color grading',
    skills: [
      'CapCut',
      'DaVinci Resolve',
      'Premiere Pro',
      'After Effects',
      'Motion Cuts',
      'Color Grading',
    ],
  },
  {
    title: 'Photo Editing',
    icon: Image,
    category: 'media',
    subtitle: 'Color balance, retouching & visual graphics',
    skills: [
      'Lightroom',
      'Photoshop',
      'Snapseed',
      'Canva',
      'Retouching',
      'YouTube Thumbnails',
    ],
  },
  {
    title: 'Photography & YT Broadcast',
    icon: Radio,
    category: 'media',
    subtitle: 'Composition, live production & stream ops',
    skills: [
      'Photography',
      'Framing & Lighting',
      'OBS Studio',
      'YouTube Live Broadcast',
      'Stream Scenes & Overlays',
      'Audio Sync',
    ],
  },
]

export const projects: Project[] = [
  {
    id: 'default-zenith',
    title: 'Zenith — Finance App',
    idea: 'Smart personal & shared family finance app with dual-space expense tracking, AI voice entry (Tamil & English), receipt scanning, UPI payment flow, and real-time Supabase sync.',
    stack: ['Kotlin', 'Jetpack Compose', 'Supabase', 'Gemini AI'],
    features: ['Personal & Family Space Sync', 'Voice AI Entry & TTS Readout', 'Receipt Scanning & Budgets'],
    github: 'https://github.com/roshzxn/zenith-app',
    live: 'https://github.com/roshzxn/zenith-app/releases/tag/v2.7.0',
    releaseTag: 'v2.7.0',
    is_active: true,
    is_custom: false,
    position: 1,
  },
  {
    id: 'default-love-vault',
    title: 'Love Vault',
    idea: 'A private couple memories keepsake app for saving moments, notes, dates, and emotional digital milestones — built with secure Supabase auth and a mobile-first UI.',
    stack: ['React', 'TypeScript', 'Supabase', 'Tailwind CSS'],
    features: ['Private couple vault', 'Chronological memory timeline', 'Supabase auth & sync'],
    github: 'https://github.com/roshzxn/zen-love-vault',
    live: 'https://zen-love-vault.lovable.app',
    is_active: true,
    is_custom: false,
    position: 2,
  },
  {
    id: 'default-study-vault',
    title: 'Study Vault',
    idea: 'An offline-first academic companion & knowledge hub for organizing lecture slides, notes, and study packs across semesters with Gemini AI study assistance and QR peer sharing.',
    stack: ['Flutter', 'Dart', 'SQLite', 'Supabase', 'Gemini AI'],
    features: ['Offline-first SQLite & Outbox Sync', 'QR Peer Sharing & Study Packs', 'Gemini AI Study Tutor'],
    github: 'https://github.com/roshzxn/study-vault',
    live: 'https://github.com/roshzxn/study-vault/releases/tag/v1.3.1',
    releaseTag: 'v1.3.1',
    is_active: true,
    is_custom: false,
    position: 3,
  },
  {
    id: 'default-agm',
    title: 'AGM — Antigravity Multi-Account',
    idea: 'Production-grade multi-account session manager and profile switcher for Google Antigravity CLI (agy) featuring isolated shadow homes, D-Bus keyring neutralization, and reboot-safe persistence.',
    stack: ['Python', 'Linux CLI', 'D-Bus Isolation', 'Shell'],
    features: ['Shadow Home Profile Isolation', 'Concurrent Multi-Account Tabs', 'Diagnostics (agm doctor)'],
    github: 'https://github.com/roshzxn/antigravity-multi-account',
    live: '',
    is_active: true,
    is_custom: false,
    position: 4,
  },
  {
    id: 'default-roshzen-portfolio',
    title: 'RoshZen Portfolio',
    idea: 'My cyber-tech personal portfolio featuring an interactive bash-style developer terminal with 80+ commands, mini-games, WebGL shaders, synced themes, and a Supabase Admin CMS.',
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Supabase'],
    features: ['80+ Command Hacker Terminal', '15 Synced Themes & CRT Mode', 'Admin CMS & Custom Display Toggle'],
    github: 'https://github.com/roshzxn/roshzen.in',
    live: 'https://roshzen.in',
    is_active: true,
    is_custom: false,
    position: 5,
  },
]

export const journey: JourneyItem[] = [
  {
    title: 'Started Computer Science Engineering',
    text: 'Began the CSE path and started connecting classroom concepts with real software ideas.',
    icon: GraduationCap,
  },
  {
    title: 'Learned Python Basics',
    text: 'Practiced programming fundamentals, logic, syntax, and beginner-friendly problem solving.',
    icon: Code2,
  },
  {
    title: 'Practiced HTML, CSS, and JavaScript',
    text: 'Built frontend fundamentals with structure, styling, interactions, and responsive thinking.',
    icon: Layers3,
  },
  {
    title: 'Started React Development',
    text: 'Moved into component-based frontend development, reusable UI, state thinking, and modern layouts.',
    icon: Layers3,
  },
  {
    title: 'Built Portfolio and App Ideas',
    text: 'Created a personal developer presence and started shaping learning apps, link pages, and web concepts.',
    icon: BriefcaseBusiness,
  },
  {
    title: 'Future Goal: Professional Software Engineer',
    text: 'Growing toward professional software engineering with stronger code quality, systems thinking, and teamwork.',
    icon: BadgeCheck,
  },
]

export const services: ServiceItem[] = [
  {
    title: 'Portfolio Websites',
    text: 'Clean personal sites for students, creators, and early-career developers.',
    icon: Globe2,
    description:
      'Editorial dark or clean personal portfolios designed to present projects, skills, and contact links with crisp motion.',
    points: [
      'Responsive hero & project showcase',
      'Smooth scroll & tactile hover states',
      'Contact flow & clean deploy setup',
    ],
    stack: ['React', 'Tailwind CSS', 'Motion'],
    contactProjectType: 'Portfolio website',
    exampleProjectId: 'default-roshzen-portfolio',
    visualKey: 'portfolio',
  },
  {
    title: 'Websites',
    text: 'Responsive websites for portfolios, E-commerce, and business needs.',
    icon: BookOpen,
    description:
      'Fast, mobile-first business and showcase websites structured around clear navigation and readable hierarchy.',
    points: [
      'Multi-section responsive layout',
      'Product or service highlight grids',
      'Lightweight Vite static builds',
    ],
    stack: ['HTML/CSS', 'React', 'Vercel'],
    contactProjectType: 'Web Applications',
    visualKey: 'websites',
  },
  {
    title: 'Link-in-Bio Pages',
    text: 'Fast, mobile-first pages for social profiles, creator links, and small brands.',
    icon: Layers3,
    description:
      'Thumb-friendly bio hubs tailored for Instagram, YouTube, and GitHub traffic with custom brand accent syncing.',
    points: [
      'Stacked mobile-first action cards',
      'Social profiles & featured links',
      'Instant load on mobile networks',
    ],
    stack: ['React', 'Tailwind CSS', 'Vercel'],
    contactProjectType: 'Creative design idea',
    visualKey: 'links',
  },
  {
    title: 'React Landing Pages',
    text: 'Modern landing pages with reusable components, clear flows, and polished UI.',
    icon: Code2,
    description:
      'Component-driven launch pages built with modular sections, clean state handling, and subtle spring transitions.',
    points: [
      'Reusable React component system',
      'Interactive filters & UI disclosures',
      'Theme-ready Tailwind CSS tokens',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS'],
    contactProjectType: 'React app idea',
    exampleProjectId: 'default-love-vault',
    visualKey: 'landing',
  },
  {
    title: 'Student Project Websites',
    text: 'Project landing pages and demo interfaces for academic and learning work.',
    icon: Database,
    description:
      'Clear showcase websites that help academic and hackathon projects explain architecture, features, and live demos.',
    points: [
      'Feature breakdown & visual schematics',
      'GitHub & live demo link routing',
      'Simple Vercel / GitHub Pages deploy',
    ],
    stack: ['React', 'Vite', 'GitHub'],
    contactProjectType: 'Student project',
    exampleProjectId: 'default-study-vault',
    visualKey: 'student',
  },
  {
    title: 'Simple App UI Concepts',
    text: 'Clean mobile and web app interface concepts for learning platforms and product ideas.',
    icon: Palette,
    description:
      'Focused screen flows, dark-surface hierarchy, and interactive prototype views to shape product ideas before scaling.',
    points: [
      'Core mobile & web screen layouts',
      'Consistent spacing & surface depth',
      'Interactive flow mockups',
    ],
    stack: ['UI/UX', 'React', 'Kotlin / Flutter'],
    contactProjectType: 'React app idea',
    exampleProjectId: 'default-zenith',
    visualKey: 'app-ui',
  },
  {
    title: 'Video Editing & Reels',
    text: 'Paced cuts, color grading, captions, and motion edits for YouTube and short-form reels.',
    icon: Film,
    description:
      'Story-driven edits built around crisp rhythm, balanced grading, and clean visual hooks for creator channels.',
    points: [
      'Short-form Reels & long-form cuts',
      'Color grading & motion accents',
      'Clean audio sync & export prep',
    ],
    stack: ['DaVinci Resolve', 'Premiere Pro', 'CapCut'],
    contactProjectType: 'Video & Photo Editing',
    visualKey: 'video',
  },
  {
    title: 'Thumbnails & Live Setup',
    text: 'High-contrast photo retouching, YouTube thumbnails, and OBS live broadcast scene layouts.',
    icon: Radio,
    description:
      'Visual packaging for channels and live streams — from color-graded stills to structured OBS overlays and scene flows.',
    points: [
      'Lightroom retouching & grading',
      'Bold YouTube thumbnail design',
      'OBS scenes, overlays & audio sync',
    ],
    stack: ['Lightroom', 'Photoshop', 'OBS Studio'],
    contactProjectType: 'Live Broadcast Setup',
    visualKey: 'broadcast',
  },
]

export const socialLinks: SocialLink[] = [
  {
    label: 'GitHub',
    handle: 'github.com/roshzxn',
    href: 'https://github.com/roshzxn',
    icon: GitBranch,
  },
  {
    label: 'Instagram',
    handle: 'instagram.com/rosh.zxn',
    href: 'https://instagram.com/rosh.zxn',
    icon: Camera,
  },
  {
    label: 'YouTube',
    handle: 'youtube.com/@roshzxn',
    href: 'https://www.youtube.com/@roshzxn',
    icon: CirclePlay,
  },
  {
    label: 'LinkedIn',
    handle: 'linkedin.com/in/arun-roshan-gj',
    href: 'https://www.linkedin.com/in/arun-roshan-gj/',
    icon: BriefcaseBusiness,
  },
  {
    label: 'Email',
    handle: 'arunroshan1003@gmail.com',
    href: 'mailto:arunroshan1003@gmail.com',
    icon: Mail,
  },
]

export const techBadges: string[] = ['React', 'JavaScript', 'Python', 'UI Design', 'App Ideas', 'Vercel']

export const designPrinciples: Principle[] = [
  { label: 'Readable code', icon: Code2 },
  { label: 'Responsive UI', icon: MonitorSmartphone },
  { label: 'Clean visuals', icon: Palette },
  { label: 'Real projects', icon: Rocket },
]
