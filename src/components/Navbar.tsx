import { Download, Zap } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { navLinks, socialLinks } from '../data/portfolio'
import StaggeredMenu from './StaggeredMenu'
import { THEME_PALETTES, applyPortfolioTheme, getStoredTheme } from '../utils/portfolioTheme'

const SPIDERVERSE_DIMENSIONS = ['spiderverse', 'gwen', '2099'] as const

const resumeUrl = '/AR-resume.pdf'

interface NavbarProps {
  hasCertificates?: boolean
}

function Navbar({ hasCertificates = true }: NavbarProps) {
  const [active, setActive] = useState('home')
  const [themeName, setThemeName] = useState(() => getStoredTheme())
  const [themePalette, setThemePalette] = useState(() => {
    const current = getStoredTheme()
    return THEME_PALETTES[current] || THEME_PALETTES.spiderverse
  })

  const visibleNavLinks = useMemo(
    () => (hasCertificates ? navLinks : navLinks.filter((link) => link.href !== '#certificates')),
    [hasCertificates]
  )

  useEffect(() => {
    const handleThemeChange = (e: Event) => {
      const customEvent = e as CustomEvent<{ theme?: string; palette?: typeof THEME_PALETTES.spiderverse }>
      if (customEvent.detail?.theme) setThemeName(customEvent.detail.theme)
      if (customEvent.detail?.palette) {
        setThemePalette(customEvent.detail.palette)
      }
    }
    window.addEventListener('portfolio-theme-change', handleThemeChange)
    return () => window.removeEventListener('portfolio-theme-change', handleThemeChange)
  }, [])

  const cycleDimension = () => {
    const idx = SPIDERVERSE_DIMENSIONS.indexOf(themeName as (typeof SPIDERVERSE_DIMENSIONS)[number])
    const next = SPIDERVERSE_DIMENSIONS[(idx + 1) % SPIDERVERSE_DIMENSIONS.length]
    applyPortfolioTheme(next)
  }

  const activeDimension = themePalette.dimension || themeName.toUpperCase()

  useEffect(() => {
    const sections = visibleNavLinks
      .map((link) => document.querySelector<HTMLElement>(link.href))
      .filter((el): el is HTMLElement => Boolean(el))

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting)
        if (visible?.target?.id) {
          setActive(visible.target.id)
        }
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    )

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [visibleNavLinks])

  const menuItems = visibleNavLinks.map((link) => ({
    label: link.label,
    ariaLabel: `Go to ${link.label} section`,
    link: link.href,
  }))

  const menuSocials = socialLinks.map((s) => ({
    label: s.label,
    link: s.href,
  }))

  const mobileDimensionBtn = (
    <button
      type="button"
      onClick={cycleDimension}
      title="Jump Spider-Verse Dimension (Miles / Gwen / 2099)"
      className="inline-flex items-center gap-1 rounded-lg border-2 border-[#00f0ff]/80 bg-[#120d1d] px-2.5 py-1.5 font-mono text-[11px] font-bold text-[#00f0ff] shadow-[2.5px_2.5px_0px_var(--portfolio-accent,#ff1e56)] transition hover:bg-[#00f0ff] hover:text-[#07060d] cursor-pointer"
    >
      <Zap size={12} />
      <span>{activeDimension}</span>
    </button>
  )

  return (
    <>
      {/* Mobile Only: StaggeredMenu from React Bits */}
      <StaggeredMenu
        className="mobile-only lg:hidden"
        isFixed={true}
        position="right"
        items={menuItems as any}
        socialItems={menuSocials as any}
        displaySocials={true}
        displayItemNumbering={true}
        colors={themePalette.menuColors || ['#07060d', '#1d0b24', '#ff1e56']}
        accentColor={themePalette.accent}
        menuButtonColor="#ffffff"
        openMenuButtonColor="#ffffff"
        changeMenuColorOnOpen={true}
        headerExtra={mobileDimensionBtn}
      />

      {/* Desktop Only: Spider-Verse Comic Navigation Header */}
      <header className="hidden lg:block fixed inset-x-0 top-4 z-50">
        <nav className="section-shell nav-shell flex min-h-16 items-center justify-between gap-2 xl:gap-3 rounded-xl px-3 xl:px-4 py-2 backdrop-blur-xl bg-[#0b0816]/90">
          <a href="#home" className="flex items-center gap-2.5 text-white group shrink-0" aria-label="RoshZen home">
            <span className="grid h-9 w-9 xl:h-10 xl:w-10 place-items-center border-2 border-[#00f0ff] bg-[var(--portfolio-accent,#ff1e56)] font-comic text-sm xl:text-base font-black text-white shadow-[3px_3px_0px_#ffe600] -skew-x-6 transition-transform duration-200 group-hover:scale-105 group-hover:rotate-[-3deg]">
              AR
            </span>
            <span>
              <span className="block font-display text-sm font-extrabold text-white tracking-wide chromatic-text">
                RoshZen
              </span>
              <span className="hidden xl:block font-mono text-[11px] text-[#00f0ff]">
                {activeDimension} // PORTFOLIO
              </span>
            </span>
          </a>

          <div className="flex items-center gap-0.5 xl:gap-1 border border-white/15 bg-[#07060d]/85 p-1 rounded-lg">
            {visibleNavLinks.map((link) => {
              const isActive = active === link.href.slice(1)
              return (
                <a
                  key={link.href}
                  href={link.href}
                  className={`px-2.5 xl:px-3.5 py-1.5 text-[11px] xl:text-xs font-mono uppercase tracking-wider transition duration-200 rounded-md whitespace-nowrap ${
                    isActive
                      ? 'bg-[#ffe600] text-[#07060d] font-extrabold shadow-[2px_2px_0px_var(--portfolio-accent,#ff1e56)] -skew-x-6'
                      : 'relative text-slate-300 hover:bg-white/5 hover:text-[#00f0ff]'
                  }`}
                >
                  {link.label}
                </a>
              )
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={cycleDimension}
              title="Jump Spider-Verse Dimension (Miles / Gwen / 2099)"
              className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#00f0ff]/75 bg-[#120d1d] px-2.5 xl:px-3 py-1.5 font-mono text-xs font-bold text-[#00f0ff] shadow-[3px_3px_0px_var(--portfolio-accent,#ff1e56)] transition hover:-translate-y-0.5 hover:bg-[#00f0ff] hover:text-[#07060d] cursor-pointer whitespace-nowrap"
            >
              <Zap size={13} />
              <span>{activeDimension}</span>
            </button>
            <a
              href={resumeUrl}
              download="Arun_Roshan_Resume.pdf"
              className="comic-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white whitespace-nowrap"
            >
              <Download size={14} />
              <span className="hidden xl:inline">Resume</span>
              <span className="xl:hidden">CV</span>
            </a>
            <a
              href="#contact"
              className="comic-btn-primary rounded-lg px-3 xl:px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider text-white whitespace-nowrap"
            >
              Contact
            </a>
          </div>
        </nav>
      </header>
    </>
  )
}

export default Navbar
