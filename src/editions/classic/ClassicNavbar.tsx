import { Download } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { navLinks, socialLinks } from '../../data/portfolio'
import StaggeredMenu from '../../components/StaggeredMenu'
import { THEME_PALETTES, getStoredTheme } from '../../utils/portfolioTheme'

const resumeUrl = '/AR-resume.pdf'

interface NavbarProps {
  hasCertificates?: boolean
}

function Navbar({ hasCertificates = true }: NavbarProps) {
  const [active, setActive] = useState('home')
  const [themePalette, setThemePalette] = useState(() => {
    const current = getStoredTheme()
    return THEME_PALETTES[current] || THEME_PALETTES.default
  })

  const visibleNavLinks = useMemo(
    () => (hasCertificates ? navLinks : navLinks.filter((link) => link.href !== '#certificates')),
    [hasCertificates]
  )

  useEffect(() => {
    const handleThemeChange = (e: Event) => {
      const customEvent = e as CustomEvent<{ palette?: typeof THEME_PALETTES.default }>
      if (customEvent.detail?.palette) {
        setThemePalette(customEvent.detail.palette)
      }
    }
    window.addEventListener('portfolio-theme-change', handleThemeChange)
    return () => window.removeEventListener('portfolio-theme-change', handleThemeChange)
  }, [])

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

  return (
    <>
      {/* Mobile Only: StaggeredMenu from React Bits */}
      <StaggeredMenu
        className="mobile-only lg:hidden"
        variant="classic"
        isFixed={true}
        position="right"
        items={menuItems as any}
        socialItems={menuSocials as any}
        displaySocials={true}
        displayItemNumbering={true}
        colors={themePalette.menuColors || ['#1c0404', '#450a0a', '#991b1b']}
        accentColor={themePalette.accent}
        menuButtonColor="#ffffff"
        openMenuButtonColor="#ffffff"
        changeMenuColorOnOpen={true}
      />

      {/* Desktop Only: Original Navigation Header */}
      <header className="hidden lg:block fixed inset-x-0 top-4 z-50">
        <nav className="section-shell nav-shell flex min-h-16 items-center justify-between gap-2 xl:gap-3 rounded-2xl px-3.5 xl:px-4 py-2.5 backdrop-blur-xl border border-red-500/15 bg-black/40 shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
          <a href="#home" className="flex shrink-0 items-center gap-2.5 text-white group" aria-label="RoshZen home">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/15 bg-gradient-to-br from-red-400 to-red-800 font-mono text-sm font-black tracking-wider text-white shadow-[0_0_28px_rgba(var(--portfolio-accent-glow-rgb,220,38,38),0.35)] transition-transform duration-200 group-hover:scale-105">
              AR
            </span>
            <span className="whitespace-nowrap">
              <span className="font-display block text-base font-extrabold tracking-tight text-white leading-tight">RoshZen</span>
              <span className="hidden xl:block text-[11px] font-medium tracking-wide text-slate-400">Arun Roshan Portfolio</span>
            </span>
          </a>

          <div className="flex items-center gap-0.5 xl:gap-1 rounded-full border border-red-400/15 bg-black/30 p-1">
            {visibleNavLinks.map((link) => {
              const isActive = active === link.href.slice(1)
              return (
                <a
                  key={link.href}
                  href={link.href}
                  className={`rounded-full px-3 xl:px-3.5 py-2 text-xs xl:text-sm whitespace-nowrap transition duration-200 ${
                    isActive
                      ? 'bg-red-500 text-white shadow-[0_0_24px_rgba(var(--portfolio-accent-glow-rgb,220,38,38),0.35)] scale-[1.02] font-medium'
                      : 'relative text-slate-300 hover:bg-red-500/10 hover:text-red-100'
                  }`}
                >
                  {link.label}
                </a>
              )
            })}
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <a
              href={resumeUrl}
              download="Arun_Roshan_Resume.pdf"
              className="classic-btn-secondary inline-flex items-center gap-1.5 rounded-xl border border-red-400/25 bg-red-500/[0.06] px-3.5 py-2 text-xs xl:text-sm font-semibold tracking-tight text-white transition duration-200 hover:-translate-y-0.5 hover:border-red-300/70 hover:bg-red-500/15 whitespace-nowrap"
            >
              <Download size={15} />
              Resume
            </a>
            <a
              href="#contact"
              className="classic-btn-primary rounded-xl bg-gradient-to-r from-red-500 to-red-700 px-3.5 py-2 text-xs xl:text-sm font-semibold tracking-tight text-white transition duration-200 hover:from-red-400 hover:to-red-600 whitespace-nowrap"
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
