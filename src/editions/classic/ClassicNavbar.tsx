import { ArrowUpRight, Download } from 'lucide-react'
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
  const [scrolled, setScrolled] = useState(false)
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
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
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
      {/* Mobile Only: StaggeredMenu */}
      <StaggeredMenu
        className="mobile-only lg:hidden"
        variant="classic"
        isFixed={true}
        position="right"
        items={menuItems as any}
        socialItems={menuSocials as any}
        displaySocials={true}
        displayItemNumbering={true}
        colors={themePalette.menuColors || ['#0c0c0f', '#1a1510', '#674425']}
        accentColor={themePalette.accent}
        menuButtonColor="#f4f2ee"
        openMenuButtonColor="#f4f2ee"
        changeMenuColorOnOpen={true}
      />

      {/* Desktop Only: Floating Editorial Navigation */}
      <header className="fixed inset-x-0 top-4 z-50 hidden lg:block">
        <nav
          className={`section-shell nav-shell flex min-h-14 items-center justify-between gap-4 rounded-full px-3 py-2 transition-all duration-300 ${
            scrolled ? 'border-white/[0.12] bg-[#0b0b0e]/88' : ''
          }`}
        >
          <a
            href="#home"
            className="group flex shrink-0 items-center gap-2.5 pl-1.5 text-[#f4f2ee]"
            aria-label="RoshZen home"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/15 bg-white/[0.04] font-serif-editorial text-sm italic text-red-200 transition-colors duration-200 group-hover:border-red-300/60 group-hover:bg-red-400/10">
              AR
            </span>
            <span className="whitespace-nowrap">
              <span className="block text-sm font-semibold tracking-tight text-[#f4f2ee]">
                RoshZen
              </span>
            </span>
          </a>

          <div className="flex items-center gap-0.5 rounded-full border border-white/[0.06] bg-white/[0.02] p-1">
            {visibleNavLinks.map((link) => {
              const isActive = active === link.href.slice(1)
              return (
                <a
                  key={link.href}
                  href={link.href}
                  className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-200 ${
                    isActive
                      ? 'bg-white/[0.1] text-[#f4f2ee]'
                      : 'text-[#9e9a92] hover:text-[#f4f2ee]'
                  }`}
                >
                  {isActive && (
                    <span
                      className="mr-1.5 inline-block h-1 w-1 rounded-full align-middle"
                      style={{ background: 'var(--portfolio-accent, #d8a878)' }}
                    />
                  )}
                  {link.label}
                </a>
              )
            })}
          </div>

          <div className="flex shrink-0 items-center gap-2 pr-0.5">
            <a
              href={resumeUrl}
              download="Arun_Roshan_Resume.pdf"
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-[#b5b0a7] transition-colors hover:text-[#f4f2ee] whitespace-nowrap"
            >
              <Download size={13} />
              Resume
            </a>
            <a
              href="#contact"
              className="classic-btn-primary inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-xs font-semibold tracking-tight whitespace-nowrap"
            >
              Contact
              <ArrowUpRight size={13} />
            </a>
          </div>
        </nav>
      </header>
    </>
  )
}

export default Navbar
