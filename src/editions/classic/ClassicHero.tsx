import { ArrowDownRight, ArrowRight, Download, Mail, Terminal } from 'lucide-react'
import { openHoloTerminal } from '../../utils/portfolioEvents'
import type { HeroStat } from '../../types/portfolio'

const resumeUrl = '/AR-resume.pdf'

const BUS_ROUTES = [
  {
    pin: 'PIN 01',
    label: 'Love Vault',
    meta: 'React • Supabase • Auth',
    href: '#project-default-love-vault',
  },
  {
    pin: 'PIN 02',
    label: 'Zenith',
    meta: 'Kotlin • Compose • Sync',
    href: '#project-default-zenith',
  },
  {
    pin: 'PIN 03',
    label: 'AGM',
    meta: 'Python • Linux CLI • D-Bus',
    href: '#project-default-agm',
  },
] as const

interface HeroProps {
  heroStats: HeroStat[]
  techBadges: string[]
  onOpenTerminal?: () => void
}

function Hero({ heroStats, techBadges, onOpenTerminal }: HeroProps) {
  const handleOpenTerminal = () => {
    if (onOpenTerminal) {
      onOpenTerminal()
    } else {
      openHoloTerminal()
    }
  }

  return (
    <section
      id="home"
      className="section-shell relative pt-20 pb-12 sm:pt-28 sm:pb-16 lg:min-h-[calc(100dvh-1.5rem)] lg:flex lg:items-center lg:py-20"
    >
      <div className="relative z-10 grid w-full gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-14">
        {/* Identity & Editorial Fold */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-[#9AA6B2]">
            <span className="inline-flex items-center gap-2 text-[#E8EDF2]">
              <span
                className="h-2 w-2 shrink-0 rounded-full bg-[var(--portfolio-accent,#2DD4BF)]"
                aria-hidden="true"
              />
              Available for Projects
            </span>
            <span aria-hidden="true">/</span>
            <span>CSE Student • India</span>
          </div>

          <h1 className="classic-hero-wordmark mt-5 font-display text-[2.75rem] font-extrabold leading-[0.95] tracking-tight text-[#E8EDF2] sm:text-6xl lg:text-[4.5rem]">
            <span className="classic-hero-subname block">Arun Roshan</span>
          </h1>

          <div className="mt-3 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-[var(--portfolio-accent,#2DD4BF)] sm:text-sm">
            <span>RoshZen</span>
            <span className="h-px flex-1 bg-white/15" aria-hidden="true" />
            <span className="text-[#9AA6B2]">Frontend &amp; App Builder</span>
          </div>

          <p className="mt-5 max-w-xl text-sm leading-7 text-[#9AA6B2] sm:text-base">
            Building practical web platforms, Android/Flutter apps, and Linux developer tools with
            React, TypeScript, Kotlin, Flutter, and Supabase.
          </p>

          {/* Primary Actions — Mobile-first stack at 360px, row on sm+ */}
          <div className="mt-6 grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
            <a
              href="#projects"
              className="classic-btn-primary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[var(--portfolio-accent,#2DD4BF)] px-5 py-2.5 text-sm font-semibold text-[var(--portfolio-accent-fg,#07090C)] transition duration-200 hover:-translate-y-0.5 hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--portfolio-accent,#2DD4BF)]"
            >
              <span>Inspect Projects</span>
              <ArrowRight size={16} />
            </a>

            <a
              href={resumeUrl}
              download="Arun_Roshan_Resume.pdf"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#10141A] px-4 py-2.5 text-sm font-semibold text-[#E8EDF2] transition duration-200 hover:border-[var(--portfolio-accent,#2DD4BF)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--portfolio-accent,#2DD4BF)]"
            >
              <Download size={16} className="text-[var(--portfolio-accent,#2DD4BF)]" />
              <span>Resume</span>
            </a>

            <button
              type="button"
              onClick={handleOpenTerminal}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#10141A] px-4 py-2.5 font-mono text-xs font-semibold text-[#E8EDF2] transition duration-200 hover:border-[var(--portfolio-accent,#2DD4BF)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--portfolio-accent,#2DD4BF)] cursor-pointer sm:text-sm"
            >
              <Terminal size={15} className="text-[var(--portfolio-accent,#2DD4BF)]" />
              <span>CLI (t)</span>
            </button>

            <a
              href="#contact"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#07090C] px-4 py-2.5 text-sm font-semibold text-[#9AA6B2] transition duration-200 hover:border-white/30 hover:text-[#E8EDF2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--portfolio-accent,#2DD4BF)]"
            >
              <Mail size={16} />
              <span>Contact</span>
            </a>
          </div>

          {/* Factual Telemetry Strip (No cards, hairline rules) */}
          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-white/10 pt-5 sm:grid-cols-4">
            {heroStats.map((stat) => (
              <div key={stat.label}>
                <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9AA6B2]">
                  {stat.label}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[#E8EDF2]">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Bold Visual Concept: SVG System Signal Bus Routing Identity -> Active Builds */}
        <div className="relative border-t border-b border-white/15 py-5 lg:border lg:border-white/12 lg:bg-[#10141A]/45 lg:p-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-3 font-mono text-[11px] uppercase tracking-[0.16em] text-[#9AA6B2]">
            <span className="inline-flex items-center gap-2 text-[#E8EDF2]">
              <span
                className="h-2 w-2 rounded-full bg-[#FF5C6C]"
                aria-hidden="true"
                title="System reference pin"
              />
              SYSTEM SIGNAL BUS
            </span>
            <span>03 FEATURED NODES</span>
          </div>

          <div className="relative mt-4 grid grid-cols-[44px_1fr] gap-2 sm:grid-cols-[56px_1fr] sm:gap-3">
            {/* Pure SVG PCB Signal Backbone & Orthogonal Traces */}
            <svg
              viewBox="0 0 56 264"
              className="h-full w-full overflow-visible"
              aria-hidden="true"
              preserveAspectRatio="none"
            >
              {/* Main vertical bus trunk */}
              <line
                x1="20"
                y1="12"
                x2="20"
                y2="232"
                stroke="#9AA6B2"
                strokeOpacity="0.28"
                strokeWidth="1.5"
              />
              <line
                x1="20"
                y1="12"
                x2="20"
                y2="232"
                stroke="var(--portfolio-accent, #2DD4BF)"
                strokeWidth="1.5"
                className="signal-trace"
              />

              {/* Root ground node (rare red accent beacon) */}
              <circle cx="20" cy="12" r="4" fill="#FF5C6C" />
              <circle cx="20" cy="12" r="8" stroke="#FF5C6C" strokeOpacity="0.35" strokeWidth="1" />

              {/* Branch taps into rows 1, 2, 3, and CLI */}
              <path d="M 20 44 H 54" stroke="var(--portfolio-accent, #2DD4BF)" strokeWidth="1.5" strokeOpacity="0.7" />
              <circle cx="20" cy="44" r="3" fill="var(--portfolio-accent, #2DD4BF)" />

              <path d="M 20 112 H 54" stroke="var(--portfolio-accent, #2DD4BF)" strokeWidth="1.5" strokeOpacity="0.7" />
              <circle cx="20" cy="112" r="3" fill="var(--portfolio-accent, #2DD4BF)" />

              <path d="M 20 180 H 54" stroke="var(--portfolio-accent, #2DD4BF)" strokeWidth="1.5" strokeOpacity="0.7" />
              <circle cx="20" cy="180" r="3" fill="var(--portfolio-accent, #2DD4BF)" />

              <path d="M 20 232 H 54" stroke="#9AA6B2" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="3 3" />
              <circle cx="20" cy="232" r="3" fill="#E8EDF2" />
            </svg>

            {/* Accessible Interactive Bus Nodes */}
            <div className="flex flex-col justify-between gap-2.5">
              {BUS_ROUTES.map((node) => (
                <a
                  key={node.pin}
                  href={node.href}
                  className="group flex min-h-[56px] items-center justify-between gap-3 border-l-2 border-[var(--portfolio-accent,#2DD4BF)] bg-[#10141A] px-3.5 py-2.5 transition duration-150 hover:bg-[#161C24] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--portfolio-accent,#2DD4BF)]"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--portfolio-accent,#2DD4BF)]">
                      {node.pin}
                    </div>
                    <div className="font-display truncate text-sm font-bold text-[#E8EDF2] sm:text-base">
                      {node.label}
                    </div>
                    <div className="truncate font-mono text-[11px] text-[#9AA6B2]">{node.meta}</div>
                  </div>
                  <ArrowDownRight
                    size={16}
                    className="shrink-0 text-[#9AA6B2] transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:text-[var(--portfolio-accent,#2DD4BF)]"
                  />
                </a>
              ))}

              <button
                type="button"
                onClick={handleOpenTerminal}
                className="group flex min-h-[44px] items-center justify-between gap-3 border-l-2 border-white/30 bg-[#07090C] px-3.5 py-2 text-left transition duration-150 hover:border-[var(--portfolio-accent,#2DD4BF)] hover:bg-[#10141A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--portfolio-accent,#2DD4BF)] cursor-pointer"
              >
                <div className="min-w-0">
                  <span className="font-mono text-xs font-semibold text-[#E8EDF2]">
                    OPEN TERMINAL BUS
                  </span>
                  <span className="ml-2 hidden font-mono text-[11px] text-[#9AA6B2] sm:inline">
                    VFS / sudo rosh / games
                  </span>
                </div>
                <Terminal
                  size={15}
                  className="shrink-0 text-[var(--portfolio-accent,#2DD4BF)]"
                />
              </button>
            </div>
          </div>

          {/* Core Stack Badges */}
          <div className="mt-5 flex flex-wrap gap-1.5 border-t border-white/10 pt-3.5">
            {techBadges.map((badge) => (
              <span
                key={badge}
                className="border border-white/12 bg-[#07090C] px-2.5 py-0.5 font-mono text-[11px] text-[#9AA6B2]"
              >
                {badge}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
