import Reveal from './Reveal'
import SectionHeader from './SectionHeader'
import type { JourneyItem } from '../types/portfolio'

interface JourneyProps {
  journey: JourneyItem[]
}

function Journey({ journey }: JourneyProps) {
  return (
    <section id="journey" className="section-shell py-14 md:py-20 relative z-10">
      <SectionHeader
        eyebrow="Learning Journey"
        title="A growth path built through practice, projects, and steady improvement."
        text="Milestones tracking my transition from curiosity to active project building and software craftsmanship."
      />

      <div className="relative mx-auto max-w-5xl">
        <div className="absolute left-5 top-0 h-full w-0.5 bg-gradient-to-b from-[#00f0ff] via-[var(--portfolio-accent,#ff1e56)] to-transparent shadow-[0_0_24px_rgba(0,240,255,0.45)] md:left-1/2" />

        <div className="grid gap-6">
          {journey.map((item, index) => {
            const Icon = item.icon
            const isEven = index % 2 === 0
            return (
              <Reveal key={item.title} delay={index * 0.05}>
                <div
                  className={`relative grid gap-5 pl-14 md:grid-cols-2 md:gap-14 md:pl-0 ${
                    isEven ? '' : 'md:[&>article]:col-start-2'
                  }`}
                >
                  <span className="absolute left-0 top-6 z-10 grid h-10 w-10 place-items-center rounded-xl border-2 border-[#00f0ff] bg-[var(--portfolio-node-bg,#0c0914)] text-[#ffe600] shadow-[3px_3px_0px_var(--portfolio-accent,#ff1e56)] md:left-1/2 md:-translate-x-1/2 transition-transform duration-300 hover:scale-110">
                    <Icon size={19} />
                  </span>

                  <article className="journey-card glass-panel rounded-2xl p-6 md:p-7">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#00f0ff] font-bold">
                        CHAPTER {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="h-2.5 w-2.5 rounded-full bg-[#ffe600] animate-ping" />
                    </div>
                    <h3 className="mt-3 text-2xl font-bold text-white chromatic-text">{item.title}</h3>
                    <p className="mt-3 leading-7 text-slate-300">{item.text}</p>
                  </article>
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
