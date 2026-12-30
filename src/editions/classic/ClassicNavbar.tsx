import { ArrowUpRight, Download } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import { navLinks, socialLinks } from '../../data/portfolio'
import StaggeredMenu from '../../components/StaggeredMenu'
import { RoshZenMark, RoshZenWordmark } from '../../components/RoshZenLogo'
import { THEME_PALETTES, getStoredTheme } from '../../utils/portfolioTheme'

const resumeUrl = '/AR-resume.pdf'

interface NavbarProps {
  hasCertificates?: boolean
}

function Navbar({ hasCertificates = true }: NavbarProps) {
  const navRef = useRef<HTMLElement>(null)
  const [active, setActive] = useState('home')
  const [scrolled, setScrolled] = useState(false)
  const [themePalette, setThemePalette] = useState(() => {
    const current = getStoredTheme()
    return THEME_PALETTES[current] || THEME_PALETTES.default
  })

  const handleGlassMove = (e: MouseEvent<HTMLElement>) => {
    const el = navRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--glass-x', `${e.clientX - rect.left}px`)
    el.style.setProperty('--glass-y', `${e.clientY - rect.top}px`)
  }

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
      <StaggeredMenu
        className="mobile-only lg:hidden"
        variant="classic"
        isFixed={true}
        position="right"
        items={menuItems as any}
        socialItems={menuSocials as any}
        displaySocials={true}
        displayItemNumbering={true}
        colors={themePalette.menuColors || ['#08090c', '#15080a', '#e50914']}
        accentColor={themePalette.accent}
        menuButtonColor="#f5f6f8"
        openMenuButtonColor="#f5f6f8"
        changeMenuColorOnOpen={true}
      />

      <header className="pointer-events-none fixed inset-x-0 top-4 z-50 hidden lg:block">
        <nav
          ref={navRef}
          onMouseMove={handleGlassMove}
          aria-label="Primary navigation"
          className={`k-liquid-nav pointer-events-auto mx-auto flex w-[calc(100%-32px)] items-center justify-between gap-2.5 overflow-hidden xl:gap-4 ${
            scrolled
              ? 'is-scrolled min-h-[52px] max-w-[1140px] px-2.5 py-1.5'
              : 'min-h-[58px] max-w-[1220px] px-3 py-2'
          }`}
        >
          <a
            href="#home"
            className="group relative z-10 flex shrink-0 items-center gap-2 pl-0.5 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            aria-label="RoshZen home"
          >
            <span className="k-liquid-chip grid h-9 w-9 shrink-0 place-items-center transition-transform duration-200 group-hover:scale-105">
              <RoshZenMark className="h-[18px] w-auto" />
            </span>
            <RoshZenWordmark className="hidden h-[13px] w-auto xl:block" />
          </a>

          <div className="k-liquid-channel relative z-10 isolate flex items-center gap-0.5 p-1">
            {visibleNavLinks.map((link) => {
              const isActive = active === link.href.slice(1)
              return (
                <a
                  key={link.href}
                  href={link.href}
                  className={`relative rounded-full px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-200 xl:px-3.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    isActive ? 'text-white' : 'text-[#b8becb] hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 28, mass: 0.9 }}
                      className="k-liquid-droplet absolute inset-0 z-0"
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </a>
              )
            })}
          </div>

          <div className="relative z-10 flex shrink-0 items-center gap-1.5 pr-0.5 xl:gap-2">
            <a
              href={resumeUrl}
              download="Arun_Roshan_Resume.pdf"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium text-[#c0c6d3] transition-colors hover:bg-white/[0.08] hover:text-white whitespace-nowrap xl:px-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Download size={13} />
              Resume
            </a>
            <a
              href="#contact"
              className="k-liquid-cta inline-flex shrink-0 items-center gap-1 px-3.5 py-1.5 text-xs font-semibold tracking-tight whitespace-nowrap xl:px-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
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
