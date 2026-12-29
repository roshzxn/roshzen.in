import Reveal from '../../components/Reveal'
import SectionHeader from './ClassicSectionHeader'
import Tilt3DCard from './Tilt3DCard'
import type { JourneyItem } from '../../types/portfolio'

interface JourneyProps {
  journey: JourneyItem[]
  indexLabel?: string
}

function Journey({ journey, indexLabel = '05' }: JourneyProps) {
  return (
    <section id="journey" className="section-shell relative z-10 py-16 sm:py-24 md:py-28">
      <SectionHeader
        indexLabel={indexLabel}
        eyebrow="Journey"
        title="Steady progression through practice, shipping, and iteration."
        text="Key milestones tracking my growth from curiosity into building full-featured web and mobile products."
      />

      <div className="relative mx-auto max-w-5xl">
        <div
          className="absolute left-5 top-0 h-full w-px md:left-1/2"
          style={{
            background:
              'linear-gradient(to bottom, rgba(var(--portfolio-accent-rgb,216,168,120),0.55), rgba(255,255,255,0.08) 70%, transparent)',
          }}
        />

        <div className="grid gap-6">
          {journey.map((item, index) => {
            const Icon = item.icon
            const isEven = index % 2 === 0
            return (
              <Reveal key={item.title} delay={index * 0.05}>
                <div
                  className={`relative grid gap-5 pl-14 md:grid-cols-2 md:pl-0 ${
                    isEven ? '' : 'md:[&>div]:col-start-2'
                  }`}
                >
                  <span className="absolute left-0 top-6 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/[0.15] bg-[#0e0e11] text-red-200 md:left-1/2 md:-translate-x-1/2">
                    <Icon size={17} />
                  </span>

                  <div>
                    <Tilt3DCard
                      maxTilt={4.5}
                      className="journey-card glass-panel rounded-3xl p-6 md:p-7"
                    >
                      <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-red-300/90 tabular-nums">
                        Step {String(index + 1).padStart(2, '0')}
                      </span>
                      <h3 className="font-serif-editorial mt-2.5 text-[1.75rem] leading-tight text-[#f4f2ee]">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-7 text-[#a19e97] sm:text-[0.95rem]">
                        {item.text}
                      </p>
                    </Tilt3DCard>
                  </div>
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default Journey
