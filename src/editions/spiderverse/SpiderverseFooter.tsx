import { useEffect, useState } from 'react'
import { THEME_PALETTES, getStoredTheme, type ThemePalette } from '../../utils/portfolioTheme'
import type { SocialLink } from '../../types/portfolio'

interface FooterProps {
  socialLinks: SocialLink[]
  extraBottomSpace?: boolean
}

function Footer({ socialLinks, extraBottomSpace = false }: FooterProps) {
  const [palette, setPalette] = useState<ThemePalette>(() => {
    const current = getStoredTheme()
    return THEME_PALETTES[current] || THEME_PALETTES.spiderverse
  })

  useEffect(() => {
    const handleThemeChange = (e: Event) => {
      const customEvent = e as CustomEvent<{ palette?: ThemePalette }>
      if (customEvent.detail?.palette) setPalette(customEvent.detail.palette)
    }
    window.addEventListener('portfolio-theme-change', handleThemeChange)
    return () => window.removeEventListener('portfolio-theme-change', handleThemeChange)
  }, [])

  const universeLabel = palette.universeLabel || 'Earth-1610 • Brooklyn'

  return (
    <footer
      className={`border-t-2 border-[#00f0ff]/35 py-9 bg-[#07060d]/90 backdrop-blur-md ${
        extraBottomSpace ? 'pb-24' : ''
      }`}
    >
      <div className="section-shell flex flex-col items-center justify-between gap-6 text-center text-sm text-slate-400 md:flex-row md:text-left">
        <div>
          <div className="flex items-center justify-center md:justify-start gap-2.5">
            <span className="grid h-8 w-8 place-items-center border-2 border-[#00f0ff] bg-[var(--portfolio-accent,#ff1e56)] font-comic text-sm font-black text-white shadow-[2px_2px_0px_#ffe600] -skew-x-6">
              AR
            </span>
            <span className="font-display text-base font-extrabold text-white tracking-wide chromatic-text">
              RoshZen
            </span>
          </div>
          <p className="mt-2 text-xs sm:text-sm text-slate-400">
            © {new Date().getFullYear()} Arun Roshan • {universeLabel} Portfolio-Verse.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2.5">
          {socialLinks
            .filter((item) => item.href)
            .map((item) => {
              const Icon = item.icon
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target={item.href.startsWith('http') ? '_blank' : undefined}
                  rel={item.href.startsWith('http') ? 'noreferrer' : undefined}
                  className="grid h-10 w-10 place-items-center rounded-lg border-2 border-[#00f0ff]/35 bg-[#120d1d] text-[#00f0ff] shadow-[2px_2px_0px_var(--portfolio-accent,#ff1e56)] transition duration-200 hover:-translate-y-1 hover:border-[#ffe600] hover:bg-[#ffe600] hover:text-[#07060d]"
                  aria-label={item.label}
                >
                  <Icon size={18} />
                </a>
              )
            })}
        </div>
      </div>
    </footer>
  )
}

export default Footer
