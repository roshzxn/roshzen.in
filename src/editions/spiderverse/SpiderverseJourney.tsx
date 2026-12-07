import Reveal from '../../components/Reveal'
import SectionHeader from './SpiderverseSectionHeader'
import type { JourneyItem } from '../../types/portfolio'

interface JourneyProps {
  journey: JourneyItem[]
}

function Journey({ journey }: JourneyProps) {
  return (
    <section id="journey" className="section-shell pt-24 pb-10 sm:pt-26 lg:pt-28 relative z-10">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <span className="comic-badge px-3 py-1 font-mono text-xs uppercase tracking-wider">
          <span>ISSUE #04 // MULTIVERSE LOG</span>
        </span>
        <span className="font-mono text-xs uppercase tracking-widest text-[#00f0ff]">
          {journey.length} Storyboard Frames
        </span>
      </div>

      <SectionHeader
        eyebrow="Origin Storyboard"
        title="A growth path built frame-by-frame through real builds."
        text="Every panel marks a shift from fundamentals to shipping full-stack web apps, mobile tools, and developer utilities."
      />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {journey.map((item, index) => {
          const Icon = item.icon
          const isLast = index === journey.length - 1
          return (
            <Reveal key={item.title} delay={index * 0.04}>
              <article
                className={`journey-card comic-panel group h-full rounded-2xl p-6 flex flex-col justify-between ${
                  isLast ? 'border-[#ffe600]/80' : ''
                }`}
              >
                <div>
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <span className="comic-badge px-2.5 py-0.5 font-mono text-[11px] uppercase">
                      <span>FRAME #{String(index + 1).padStart(2, '0')}</span>
                    </span>
                    <span className="grid h-10 w-10 place-items-center rounded-xl border-2 border-[#00f0ff]/60 bg-[#0c0914] text-[#00f0ff] shadow-[3px_3px_0px_var(--portfolio-accent,#ff1e56)] transition duration-200 group-hover:bg-[#ffe600] group-hover:text-[#07060d] group-hover:border-[#07060d]">
                      <Icon size={18} />
                    </span>
                  </div>

                  <h3 className="text-xl font-black text-white transition-colors group-hover:text-[#ffe600] chromatic-text">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-6 text-slate-300">{item.text}</p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[10px] uppercase tracking-widest text-slate-400">
                  <span>{isLast ? 'ACTIVE TRAJECTORY' : 'MILESTONE LOCKED'}</span>
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isLast ? 'bg-[#ffe600] animate-ping' : 'bg-[#00f0ff]'
                    }`}
                  />
                </div>
              </article>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}

export default Journey
