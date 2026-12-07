import { BookOpen, Download, Layers, ScrollText, Terminal, Zap } from 'lucide-react'
import { useEffect, useState } from 'react'
import { socialLinks } from '../../data/portfolio'
import {
  COMIC_ISSUES,
  SPIDERVERSE_DIMENSIONS,
  type DimensionKey,
  type IssueId,
  type ViewMode,
} from '../../data/spiderverseIssues'
import StaggeredMenu from '../../components/StaggeredMenu'
import { THEME_PALETTES, applyPortfolioTheme, getStoredTheme, type ThemePalette } from '../../utils/portfolioTheme'

const resumeUrl = '/AR-resume.pdf'

interface NavbarProps {
  activeIssue: IssueId
  onSelectIssue: (issue: IssueId) => void
  viewMode: ViewMode
  onToggleViewMode: () => void
  onOpenTerminal: () => void
  onDimensionJump?: (nextTheme: DimensionKey, palette: ThemePalette) => void
}

function Navbar({
  activeIssue,
  onSelectIssue,
  viewMode,
  onToggleViewMode,
  onOpenTerminal,
  onDimensionJump,
}: NavbarProps) {
  const [scrollActive, setScrollActive] = useState<IssueId>('origin')
  const [themeName, setThemeName] = useState(() => getStoredTheme())
  const [themePalette, setThemePalette] = useState<ThemePalette>(() => {
    const current = getStoredTheme()
    return THEME_PALETTES[current] || THEME_PALETTES.spiderverse
  })

  useEffect(() => {
    const handleThemeChange = (e: Event) => {
      const customEvent = e as CustomEvent<{ theme?: string; palette?: ThemePalette }>
      if (customEvent.detail?.theme) setThemeName(customEvent.detail.theme)
      if (customEvent.detail?.palette) setThemePalette(customEvent.detail.palette)
    }
    window.addEventListener('portfolio-theme-change', handleThemeChange)
    return () => window.removeEventListener('portfolio-theme-change', handleThemeChange)
  }, [])

  // Track active issue via scrollspy when in continuous scroll mode
  useEffect(() => {
    if (viewMode !== 'scroll') return
    const targets = COMIC_ISSUES.map((issue) => ({
      id: issue.id,
      el: document.querySelector<HTMLElement>(issue.anchor),
    })).filter((entry): entry is { id: IssueId; el: HTMLElement } => Boolean(entry.el))

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting)
        if (!visible) return
        const found = targets.find((t) => t.el === visible.target)
        if (found) setScrollActive(found.id)
      },
      { rootMargin: '-32% 0px -55% 0px', threshold: 0 }
    )

    targets.forEach((t) => observer.observe(t.el))
    return () => observer.disconnect()
  }, [viewMode])

  const cycleDimension = () => {
    const idx = SPIDERVERSE_DIMENSIONS.indexOf(themeName as DimensionKey)
    const next = SPIDERVERSE_DIMENSIONS[(idx + 1) % SPIDERVERSE_DIMENSIONS.length]
    applyPortfolioTheme(next)
    const nextPalette = THEME_PALETTES[next] || THEME_PALETTES.spiderverse
    onDimensionJump?.(next, nextPalette)
  }

  const handleIssueSelect = (issueId: IssueId) => {
    onSelectIssue(issueId)
    if (viewMode === 'scroll') {
      const meta = COMIC_ISSUES.find((i) => i.id === issueId)
      if (meta) {
        document.querySelector(meta.anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }
  }

  const activeDimension = themePalette.dimension || themeName.toUpperCase()
  const activeCodename = themePalette.codename || `${activeDimension} // PORTFOLIO`
  const highlightedIssue = viewMode === 'spread' ? activeIssue : scrollActive

  const menuItems = [
    ...COMIC_ISSUES.map((issue) => ({
      label: `${issue.number} ${issue.shortLabel}`,
      ariaLabel: `Jump to ${issue.title}`,
      link: issue.anchor,
      onClick: () => handleIssueSelect(issue.id),
    })),
    {
      label: viewMode === 'spread' ? 'Scroll Mode' : 'Spread Mode',
      ariaLabel: 'Toggle reading mode',
      link: '#home',
      onClick: onToggleViewMode,
    },
  ]

  const menuSocials = socialLinks.map((s) => ({
    label: s.label,
    link: s.href,
  }))

  const mobileHeaderExtras = (
    <div className="flex items-center gap-1 shrink-0">
      <button
        type="button"
        onClick={cycleDimension}
        title="Jump Spider-Verse Dimension (Miles / Gwen / 2099)"
        className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-lg border-2 border-[#00f0ff]/80 bg-[#120d1d] px-1.5 sm:px-2 py-1 font-mono text-[10px] font-bold text-[#00f0ff] shadow-[2px_2px_0px_var(--portfolio-accent,#ff1e56)] transition hover:bg-[#00f0ff] hover:text-[#07060d] cursor-pointer"
      >
        <Zap size={10} />
        <span>{activeDimension}</span>
      </button>

      <button
        type="button"
        onClick={onToggleViewMode}
        title={viewMode === 'spread' ? 'Switch to Continuous Scroll' : 'Switch to Comic Issue Reader'}
        className="hidden min-[430px]:inline-flex items-center justify-center shrink-0 rounded-lg border-2 border-white/25 bg-[#120d1d] p-1 text-slate-200 hover:border-[#ffe600] hover:text-[#ffe600] transition cursor-pointer"
        aria-label="Toggle reading mode"
      >
        {viewMode === 'spread' ? <ScrollText size={13} /> : <BookOpen size={13} />}
      </button>

      <button
        type="button"
        onClick={onOpenTerminal}
        title="Open Holo-Terminal (t)"
        className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-lg border-2 border-[#ffe600]/80 bg-[#ffe600] px-1.5 sm:px-2 py-1 font-mono text-[10px] font-extrabold text-[#07060d] shadow-[2px_2px_0px_var(--portfolio-accent,#ff1e56)] transition active:scale-95 cursor-pointer"
        aria-label="Open Holo-Terminal"
      >
        <Terminal size={11} />
        <span className="hidden min-[460px]:inline">CLI</span>
      </button>
    </div>
  )

  return (
    <>
      {/* Mobile Only: StaggeredMenu */}
      <StaggeredMenu
        className="mobile-only lg:hidden"
        variant="spiderverse"
        isFixed={true}
        position="right"
        items={menuItems as never[]}
        socialItems={menuSocials as never[]}
        displaySocials={true}
        displayItemNumbering={true}
        colors={themePalette.menuColors || ['#07060d', '#1d0b24', '#ff1e56']}
        accentColor={themePalette.accent}
        menuButtonColor="#ffffff"
        openMenuButtonColor="#ffffff"
        changeMenuColorOnOpen={true}
        headerExtra={mobileHeaderExtras}
        onLogoClick={() => handleIssueSelect('origin')}
      />

      {/* Desktop Only: Spider-Verse Multiverse HUD */}
      <header className="hidden lg:block fixed inset-x-0 top-3.5 z-50">
        <nav className="section-shell nav-shell flex min-h-16 items-center justify-between gap-2 xl:gap-3 rounded-xl px-3 xl:px-4 py-2 backdrop-blur-xl bg-[#0b0816]/90">
          {/* Crest & Dimension Identity */}
          <button
            type="button"
            onClick={() => handleIssueSelect('origin')}
            className="flex items-center gap-2.5 text-left text-white group shrink-0 cursor-pointer"
            aria-label="RoshZen Origin Cover"
          >
            <span className="grid h-9 w-9 xl:h-10 xl:w-10 place-items-center border-2 border-[#00f0ff] bg-[var(--portfolio-accent,#ff1e56)] font-comic text-sm xl:text-base font-black text-white shadow-[3px_3px_0px_#ffe600] -skew-x-6 transition-transform duration-200 group-hover:scale-105 group-hover:rotate-[-3deg]">
              AR
            </span>
            <span>
              <span className="block font-display text-sm font-extrabold text-white tracking-wide chromatic-text">
                RoshZen
              </span>
              <span className="hidden xl:block font-mono text-[10px] font-bold tracking-wider text-[#00f0ff]">
                {activeCodename}
              </span>
            </span>
          </button>

          {/* 5-Issue Chapter Selector */}
          <div className="flex items-center gap-0.5 xl:gap-1 border border-white/15 bg-[#07060d]/85 p-1 rounded-lg">
            {COMIC_ISSUES.map((issue) => {
              const isActive = highlightedIssue === issue.id
              return (
                <button
                  key={issue.id}
                  type="button"
                  onClick={() => handleIssueSelect(issue.id)}
                  className={`px-2.5 xl:px-3 py-1.5 text-[11px] xl:text-xs font-mono uppercase tracking-wider transition duration-200 rounded-md whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[#ffe600] text-[#07060d] font-extrabold shadow-[2px_2px_0px_var(--portfolio-accent,#ff1e56)] -skew-x-6'
                      : 'text-slate-300 hover:bg-white/5 hover:text-[#00f0ff]'
                  }`}
                >
                  <span className="opacity-70 mr-1">{issue.number}</span>
                  <span>{issue.shortLabel}</span>
                </button>
              )
            })}
          </div>

          {/* Controls: Mode Toggle, Dimension Jump, Terminal Drawer, Resume */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleViewMode}
              title={
                viewMode === 'spread'
                  ? 'Reading in Comic Spread Mode — click for All-Issues Scroll'
                  : 'Reading in Scroll Mode — click for Comic Spread Mode'
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-[#120d1d] px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase text-slate-200 hover:border-[#ffe600] hover:text-[#ffe600] transition cursor-pointer whitespace-nowrap"
            >
              {viewMode === 'spread' ? <Layers size={13} className="text-[#ffe600]" /> : <ScrollText size={13} className="text-[#00f0ff]" />}
              <span className="hidden xl:inline">{viewMode === 'spread' ? 'Spread' : 'Scroll'}</span>
            </button>

            <button
              type="button"
              onClick={cycleDimension}
              title="Jump Spider-Verse Dimension (Miles / Gwen / 2099)"
              className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#00f0ff]/75 bg-[#120d1d] px-2.5 py-1.5 font-mono text-xs font-bold text-[#00f0ff] shadow-[3px_3px_0px_var(--portfolio-accent,#ff1e56)] transition hover:-translate-y-0.5 hover:bg-[#00f0ff] hover:text-[#07060d] cursor-pointer whitespace-nowrap"
            >
              <Zap size={13} />
              <span>{activeDimension}</span>
            </button>

            <button
              type="button"
              onClick={onOpenTerminal}
              title="Open Holo-Terminal Drawer (Press 't')"
              className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#ffe600] bg-[#ffe600] px-2.5 py-1.5 font-mono text-xs font-black text-[#07060d] shadow-[3px_3px_0px_var(--portfolio-accent,#ff1e56)] transition hover:-translate-y-0.5 hover:bg-white cursor-pointer whitespace-nowrap"
            >
              <Terminal size={13} />
              <span>CLI</span>
              <kbd className="hidden xl:inline rounded bg-[#07060d]/15 px-1 py-0.2 text-[10px]">T</kbd>
            </button>

            <a
              href={resumeUrl}
              download="Arun_Roshan_Resume.pdf"
              className="comic-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold uppercase tracking-wider text-white whitespace-nowrap"
              title="Download Resume PDF"
            >
              <Download size={14} />
              <span className="hidden xl:inline">CV</span>
            </a>
          </div>
        </nav>
      </header>
    </>
  )
}

export default Navbar
