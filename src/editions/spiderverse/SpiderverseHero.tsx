import { ArrowRight, Download, Mail, Sparkles, Terminal, Zap } from 'lucide-react'
import { motion } from 'motion/react'
import { useState, useEffect } from 'react'
import arunAvatar from '../../assets/arun-roshan-avatar.webp'
import { SPIDERVERSE_DIMENSIONS, type DimensionKey, type IssueId } from '../../data/spiderverseIssues'
import type { HeroStat } from '../../types/portfolio'
import { THEME_PALETTES, applyPortfolioTheme, getStoredTheme, type ThemePalette } from '../../utils/portfolioTheme'

const resumeUrl = '/AR-resume.pdf'

const roles = [
  'CSE Student',
  'Frontend Developer',
  'App Developer',
  'React Builder',
  'Future Software Engineer',
]

function TypingRoles() {
  const [roleIndex, setRoleIndex] = useState(0)
  const [text, setText] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const current = roles[roleIndex]
    let timeout: ReturnType<typeof setTimeout>

    if (!deleting && text === current) {
      timeout = setTimeout(() => setDeleting(true), 2000)
    } else if (deleting && text === '') {
      setDeleting(false)
      setRoleIndex((prev) => (prev + 1) % roles.length)
    } else {
      const speed = deleting ? 35 : 75
      timeout = setTimeout(() => {
        setText(deleting ? current.slice(0, text.length - 1) : current.slice(0, text.length + 1))
      }, speed)
    }

    return () => clearTimeout(timeout)
  }, [text, deleting, roleIndex])

  return (
    <span>
      {text}
      <span className="ml-1 inline-block h-[1.1em] w-[3px] animate-pulse bg-[#ffe600] align-middle" />
    </span>
  )
}

interface HeroProps {
  heroStats: HeroStat[]
  techBadges: string[]
  onSelectIssue?: (issue: IssueId) => void
  onOpenTerminal?: () => void
  onDimensionJump?: (nextTheme: DimensionKey, palette: ThemePalette) => void
}

function Hero({
  heroStats,
  techBadges,
  onSelectIssue,
  onOpenTerminal,
  onDimensionJump,
}: HeroProps) {
  const [themeName, setThemeName] = useState(() => getStoredTheme())
  const [palette, setPalette] = useState<ThemePalette>(() => {
    const current = getStoredTheme()
    return THEME_PALETTES[current] || THEME_PALETTES.spiderverse
  })

  useEffect(() => {
    const handleThemeChange = (e: Event) => {
      const customEvent = e as CustomEvent<{ theme?: string; palette?: ThemePalette }>
      if (customEvent.detail?.theme) setThemeName(customEvent.detail.theme)
      if (customEvent.detail?.palette) setPalette(customEvent.detail.palette)
    }
    window.addEventListener('portfolio-theme-change', handleThemeChange)
    return () => window.removeEventListener('portfolio-theme-change', handleThemeChange)
  }, [])

  const selectDimension = (dim: DimensionKey) => {
    applyPortfolioTheme(dim)
    const nextPalette = THEME_PALETTES[dim] || THEME_PALETTES.spiderverse
    onDimensionJump?.(dim, nextPalette)
  }

  const jumpToIssue = (issue: IssueId, fallbackHref: string) => {
    if (onSelectIssue) {
      onSelectIssue(issue)
      return
    }
    document.querySelector(fallbackHref)?.scrollIntoView({ behavior: 'smooth' })
  }

  const activeDimLabel = palette.universeLabel || 'Earth-1610 • Brooklyn'
  const activeTagline = palette.tagline || 'Anyone can wear the mask. Build across dimensions.'

  return (
    <section id="home" className="section-shell relative pt-20 pb-8 sm:pt-26 lg:pt-28 lg:pb-12">
      {/* Comic Issue Masthead Header Strip */}
      <div className="mb-4 sm:mb-6 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 border-b-2 border-white/15 pb-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="comic-badge px-3 py-1 font-mono text-xs uppercase tracking-wider">
            <Sparkles size={13} className="text-[#07060d]" />
            <span>ISSUE #01 // COVER</span>
          </span>
          <span className="rounded-md border border-[#00f0ff]/40 bg-[#0c0914] px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-[#00f0ff]">
            {activeDimLabel}
          </span>
        </div>

        <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-widest text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            ROSHZEN.EXE ONLINE
          </span>
          <span className="hidden sm:inline text-white/25">|</span>
          <span className="hidden sm:inline text-[#ffe600] font-bold">2026 EDITION</span>
        </div>
      </div>

      {/* Main Asymmetric Comic Cover Spread */}
      <div className="grid gap-8 lg:grid-cols-[1.18fr_0.82fr] lg:items-center">
        {/* Left: Cover Typography, Caption Box, Actions & Stats */}
        <motion.div
          className="min-w-0"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-[#00f0ff] mb-3">
            <TypingRoles />
          </p>

          <h1 className="hero-title-glow chromatic-glitch text-[2.65rem] font-black leading-[0.92] text-white sm:text-7xl xl:text-[5.5rem]">
            <span className="block font-comic tracking-wider text-white chromatic-text">
              ROSHZEN
            </span>
            <span className="mt-1 block bg-gradient-to-r from-[#00f0ff] via-white to-[var(--portfolio-accent,#ff1e56)] bg-clip-text pb-1.5 sm:pb-2 text-transparent">
              Arun Roshan
            </span>
          </h1>

          {/* Comic Speech / Caption Box */}
          <div className="mt-4 sm:mt-5 grid gap-3 sm:grid-cols-[1fr_auto] items-stretch">
            <div className="comic-panel rounded-xl p-4 sm:p-5 border-l-4 border-l-[#ffe600]">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#ffe600] mb-1.5">
                NARRATOR // {palette.codename || 'E-1610'}
              </p>
              <p className="text-sm sm:text-base leading-6 text-slate-100">
                I build modern websites, React apps, offline-first mobile tools, and creative
                developer experiences. <span className="text-[#00f0ff] font-semibold">{activeTagline}</span>
              </p>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="mt-5 sm:mt-6 grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => jumpToIssue('projects', '#projects')}
              className="comic-btn-primary col-span-2 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white cursor-pointer"
            >
              <span>Inspect Case Files</span>
              <ArrowRight size={16} />
            </button>

            <button
              type="button"
              onClick={onOpenTerminal}
              className="col-span-2 inline-flex items-center justify-center gap-2 rounded-lg border-2 border-[#07060d] bg-[#ffe600] px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-black uppercase tracking-wider text-[#07060d] shadow-[4px_4px_0px_var(--portfolio-accent,#ff1e56)] transition hover:-translate-y-0.5 hover:bg-white cursor-pointer"
            >
              <Terminal size={16} />
              <span>Holo-Terminal</span>
              <kbd className="rounded bg-[#07060d]/15 px-1.5 py-0.5 font-mono text-[11px]">T</kbd>
            </button>

            <button
              type="button"
              onClick={() => jumpToIssue('signal', '#contact')}
              className="comic-btn-secondary inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-white cursor-pointer"
            >
              <Mail size={15} className="text-[#00f0ff]" />
              <span>Signal HQ</span>
            </button>

            <a
              href={resumeUrl}
              download="Arun_Roshan_Resume.pdf"
              className="comic-btn-secondary inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-white"
            >
              <Download size={15} className="text-[#ffe600]" />
              <span>CV</span>
            </a>
          </div>

          {/* Tech Chips */}
          <div className="mt-6 flex flex-wrap gap-2">
            {techBadges.map((badge) => (
              <span
                key={badge}
                className="border-2 border-[#00f0ff]/40 bg-[#120d1d]/90 px-3 py-1 font-mono text-xs font-bold text-slate-100 shadow-[2.5px_2.5px_0px_var(--portfolio-accent,#ff1e56)] transition hover:-translate-y-0.5 hover:border-[#ffe600] hover:text-[#ffe600]"
              >
                {badge}
              </span>
            ))}
          </div>

          {/* Compact 4-Tile Hero Telemetry Strip */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {heroStats.map((stat) => (
              <div
                key={stat.label}
                className="comic-panel rounded-xl p-3"
              >
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#00f0ff]">
                  {stat.label}
                </p>
                <p className="mt-1 font-bold text-white text-xs sm:text-sm truncate">{stat.value}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right: Framed Spider-Verse Character Panel + Live Dimension Switcher */}
        <motion.div
          className="relative"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="comic-panel relative overflow-hidden rounded-2xl p-5 sm:p-6">
            {/* Top Comic Panel Strip */}
            <div className="mb-4 flex items-center justify-between gap-2 border-b border-white/15 pb-3">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#ffe600]">
                VARIANT // {palette.dimension || 'E-1610'}
              </span>
              <span className="rounded bg-[#00f0ff]/15 border border-[#00f0ff]/40 px-2 py-0.5 font-mono text-[10px] font-bold text-[#00f0ff]">
                AVAILABLE FOR PROJECTS
              </span>
            </div>

            {/* Framed Portrait + Floating Comic Callout */}
            <div className="relative mx-auto flex flex-col items-center">
              <div className="relative w-full max-w-[260px] sm:max-w-[290px]">
                {/* Spinning Portal Halo */}
                <div
                  className="pointer-events-none absolute -inset-3 rounded-2xl border-2 border-dashed border-[#00f0ff]/40"
                  aria-hidden="true"
                />
                <div className="relative overflow-hidden rounded-2xl border-2 border-[#00f0ff] bg-[var(--portfolio-card-bg,#120d1d)] p-2 shadow-[6px_6px_0px_var(--portfolio-accent,#ff1e56)] transition-transform duration-300 hover:rotate-[-1.5deg]">
                  <img
                    src={arunAvatar}
                    alt="Arun Roshan profile portrait"
                    width={290}
                    height={362}
                    decoding="async"
                    fetchPriority="high"
                    className="block aspect-[4/5] h-auto w-full rounded-xl object-contain"
                  />
                </div>

                {/* Speech Bubble Tag */}
                <div className="comic-speech-box -mt-4 ml-auto mr-1 w-fit -rotate-2 rounded-lg px-3 py-1.5 text-xs font-black uppercase tracking-wide">
                  Frontend + App Ideas!
                </div>
              </div>

              {/* Interactive Multiverse Dimension Switcher */}
              <div className="mt-5 w-full rounded-xl border border-white/15 bg-[#07060d]/85 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-slate-300">
                    <Zap size={13} className="text-[#ffe600]" />
                    Shift Universe
                  </span>
                  <span className="font-mono text-[10px] text-[#00f0ff]">Live Theme &amp; FX</span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {SPIDERVERSE_DIMENSIONS.map((dim) => {
                    const p = THEME_PALETTES[dim]
                    const isCurrent = themeName === dim
                    const label = dim === 'spiderverse' ? 'Miles' : dim === 'gwen' ? 'Gwen' : '2099'
                    return (
                      <button
                        key={dim}
                        type="button"
                        onClick={() => selectDimension(dim)}
                        className={`rounded-lg border px-2 py-2 text-center font-mono transition cursor-pointer ${
                          isCurrent
                            ? 'border-[#ffe600] bg-[#ffe600] text-[#07060d] font-black shadow-[2px_2px_0px_var(--portfolio-accent,#ff1e56)]'
                            : 'border-white/15 bg-[#120d1d] text-slate-300 hover:border-[#00f0ff] hover:text-white'
                        }`}
                      >
                        <span className="block text-[11px] font-extrabold">{p.dimension}</span>
                        <span className="block text-[10px] opacity-80">{label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default Hero
