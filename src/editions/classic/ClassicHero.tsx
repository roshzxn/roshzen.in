import { ArrowRight, Download, Mail, Terminal } from 'lucide-react'
import { openHoloTerminal } from '../../utils/portfolioEvents'
import type { HeroStat } from '../../types/portfolio'

const resumeUrl = '/AR-resume.pdf'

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
      className="section-shell relative flex items-center pt-20 pb-12 sm:pt-28 sm:pb-16 lg:min-h-[calc(100dvh-1.5rem)] lg:py-20"
    >
      <div className="relative z-10 grid w-full items-center gap-8 sm:gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
        {/* Mobile-first visual core slot shown right under header on small screens, right column on lg+ */}
        <div className="order-2 lg:order-2 flex justify-center lg:justify-end">
          <div className="w-full max-w-[300px] sm:max-w-[360px] lg:max-w-[410px] rounded-3xl border border-[rgba(154,166,178,0.18)] bg-[#10141A] p-3 sm:p-4 shadow-[0_24px_70px_rgba(0,0,0,0.45)]">
            <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[11px] text-[#9AA6B2]">
              <span className="inline-flex items-center gap-2 text-[#E8EDF2]">
                <span className="h-2 w-2 rounded-full bg-[var(--portfolio-accent,#2DD4BF)]" />
                RZ CORE // STATIC
              </span>
              <span>v1.0</span>
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#07090C]">
              <img
                src="/rz-core.svg"
                alt="RZ Core geometric diagram"
                width={400}
                height={400}
                decoding="async"
                fetchPriority="high"
                className="block aspect-square h-auto w-full object-contain"
              />
            </div>

            <div className="mt-3 flex items-center justify-between font-mono text-[11px] text-[#9AA6B2]">
              <span>Static vector emblem</span>
              <button
                type="button"
                onClick={handleOpenTerminal}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(var(--portfolio-accent-rgb,45,212,191),0.3)] bg-[#07090C] px-2.5 py-1 text-[#E8EDF2] transition hover:border-[var(--portfolio-accent,#2DD4BF)] hover:text-[var(--portfolio-accent,#2DD4BF)] cursor-pointer"
              >
                <Terminal size={12} className="text-[var(--portfolio-accent,#2DD4BF)]" />
                <span>CLI (t)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Hero Copy & Primary Actions */}
        <div className="order-1 lg:order-1 min-w-0 text-left">
          <div className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-[rgba(154,166,178,0.22)] bg-[#10141A] px-3.5 py-1.5 font-mono text-xs font-medium text-[#E8EDF2] sm:text-sm">
            <span
              className="h-2 w-2 shrink-0 rounded-full bg-[var(--portfolio-accent,#2DD4BF)]"
              aria-hidden="true"
            />
            <span className="truncate">Available for Projects</span>
            <span className="hidden sm:inline text-[#9AA6B2]">• CSE Student</span>
          </div>

          <h1 className="classic-hero-wordmark mt-5 font-display text-[2.5rem] font-extrabold leading-[1.02] tracking-tight text-[#E8EDF2] sm:text-6xl lg:text-7xl">
            <span className="classic-hero-subname block">Arun Roshan</span>
            <span className="mt-1 block text-2xl sm:text-3xl lg:text-4xl font-bold text-[var(--portfolio-accent,#2DD4BF)]">
              RoshZen
            </span>
          </h1>

          <p className="mt-3 font-mono text-xs uppercase tracking-[0.16em] text-[#9AA6B2] sm:text-sm">
            CSE Student • Frontend &amp; App Developer
          </p>

          <p className="mt-4 max-w-xl text-sm leading-7 text-[#9AA6B2] sm:text-base sm:leading-7">
            I build web apps, mobile apps, and developer tools using React, TypeScript, Kotlin,
            Flutter, and Supabase while strengthening core software engineering fundamentals.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {techBadges.map((badge) => (
              <span
                key={badge}
                className="rounded-lg border border-[rgba(154,166,178,0.18)] bg-[#10141A] px-3 py-1 font-mono text-xs text-[#E8EDF2]"
              >
                {badge}
              </span>
            ))}
          </div>

          <div className="mt-6 flex flex-col gap-2.5 sm:mt-8 sm:flex-row sm:flex-wrap sm:gap-3">
            <a
              href="#projects"
              className="classic-btn-primary inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--portfolio-accent,#2DD4BF)] px-5 py-3 text-sm font-semibold tracking-tight text-[var(--portfolio-accent-fg,#07090C)] transition duration-200 hover:-translate-y-0.5 hover:opacity-95"
            >
              <span>View Projects</span>
              <ArrowRight size={17} />
            </a>

            <a
              href={resumeUrl}
              download="Arun_Roshan_Resume.pdf"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[rgba(154,166,178,0.25)] bg-[#10141A] px-5 py-3 text-sm font-semibold tracking-tight text-[#E8EDF2] transition duration-200 hover:-translate-y-0.5 hover:border-[var(--portfolio-accent,#2DD4BF)]"
            >
              <Download size={17} className="text-[var(--portfolio-accent,#2DD4BF)]" />
              <span>Download Resume</span>
            </a>

            <button
              type="button"
              onClick={handleOpenTerminal}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[rgba(154,166,178,0.25)] bg-[#10141A] px-5 py-3 text-sm font-semibold tracking-tight text-[#E8EDF2] transition duration-200 hover:-translate-y-0.5 hover:border-[var(--portfolio-accent,#2DD4BF)] cursor-pointer"
            >
              <Terminal size={17} className="text-[var(--portfolio-accent,#2DD4BF)]" />
              <span>Open Terminal</span>
            </button>

            <a
              href="#contact"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[rgba(154,166,178,0.25)] bg-[#10141A] px-5 py-3 text-sm font-semibold tracking-tight text-[#E8EDF2] transition duration-200 hover:-translate-y-0.5 hover:border-[var(--portfolio-accent,#2DD4BF)]"
            >
              <Mail size={17} className="text-[var(--portfolio-accent,#2DD4BF)]" />
              <span>Contact</span>
            </a>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
            {heroStats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-[rgba(154,166,178,0.16)] bg-[#10141A] p-3"
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9AA6B2]">
                  {stat.label}
                </p>
                <p className="font-display mt-1 text-sm font-bold text-[#E8EDF2] sm:text-base">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
