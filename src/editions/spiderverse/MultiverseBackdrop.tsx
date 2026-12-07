import { useEffect, useState } from 'react'
import { THEME_PALETTES, getStoredTheme, type ThemePalette } from '../../utils/portfolioTheme'

function MultiverseBackdrop() {
  const [themeName, setThemeName] = useState<string>(() => getStoredTheme())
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

  const variant = palette.fxVariant || (themeName === 'gwen' ? 'e65' : themeName === '2099' ? 'e928' : 'e1610')
  const dimension = palette.dimension || themeName.toUpperCase()

  const bannerLines =
    variant === 'e65'
      ? [
          `${dimension} // GHOST-SPIDER // NEON CANVAS`,
          'BALLET VELOCITY // CLEAN FRONTEND',
          'ROSHZEN.EXE // IN EVERY OTHER UNIVERSE',
          'REACT • TYPESCRIPT • MOTION // E-65',
          'WEB-SILK RHYTHM // ZERO NOISE',
          'CODE • DESIGN • MULTIVERSE // E-65',
        ]
      : variant === 'e928'
      ? [
          `${dimension} // NUEVA YORK // SPIDER-SOCIETY HQ`,
          'CANON ARCHITECTURE // VERIFIED BUILDS',
          'ROSHZEN.EXE // HOLOGRAM TELEMETRY',
          'TYPESCRIPT • SYSTEMS • AI // E-928',
          'PORTAL INTEGRITY // 100% LOCKED',
          'CODE • DESIGN • MULTIVERSE // E-928',
        ]
      : [
          `${dimension} // MILES // BROOKLYN SECTOR`,
          'ANYONE CAN WEAR THE MASK // ROSHZEN',
          'ROSHZEN.EXE // LEAP OF FAITH',
          'REACT • FLUTTER • PYTHON // E-1610',
          'THWIP! // PORTAL OVERRIDE // ACTIVE',
          'CODE • DESIGN • MULTIVERSE // E-1610',
        ]

  return (
    <div className={`app-background fx-${variant}`} aria-hidden="true">
      <div className="site-backdrop" />

      {/* Dimension-specific procedural vector layer */}
      {variant === 'e1610' && (
        <svg className="dimension-svg dimension-svg-web" viewBox="0 0 800 800" preserveAspectRatio="xMaxYMin slice">
          <g stroke="currentColor" strokeWidth="1.2" fill="none" opacity="0.22">
            <line x1="800" y1="0" x2="260" y2="120" />
            <line x1="800" y1="0" x2="340" y2="340" />
            <line x1="800" y1="0" x2="520" y2="540" />
            <line x1="800" y1="0" x2="700" y2="680" />
            <path d="M720,0 Q700,85 620,120 Q560,145 500,100" />
            <path d="M620,0 Q595,145 480,210 Q385,255 310,185" />
            <path d="M510,0 Q475,215 330,305 Q215,375 120,275" />
            <path d="M390,0 Q345,295 170,415" />
          </g>
        </svg>
      )}

      {variant === 'e65' && (
        <svg className="dimension-svg dimension-svg-rings" viewBox="0 0 900 900" preserveAspectRatio="xMidYMid slice">
          <g fill="none" stroke="currentColor" opacity="0.24">
            <circle cx="760" cy="180" r="140" strokeWidth="1.5" strokeDasharray="10 8" />
            <circle cx="760" cy="180" r="240" strokeWidth="1" />
            <circle cx="760" cy="180" r="340" strokeWidth="1.5" strokeDasharray="4 10" />
            <circle cx="140" cy="740" r="220" strokeWidth="1.2" strokeDasharray="14 6" />
          </g>
        </svg>
      )}

      {variant === 'e928' && (
        <div className="dimension-hex-grid" />
      )}

      <div className="tech-grid" />

      <div className="binary-field">
        {bannerLines.map((line) => (
          <span key={line}>{line}</span>
        ))}
      </div>

      <div className="scanline" />
    </div>
  )
}

export default MultiverseBackdrop
