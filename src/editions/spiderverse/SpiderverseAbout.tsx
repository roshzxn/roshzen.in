import { CheckCircle2 } from 'lucide-react'
import Reveal from '../../components/Reveal'
import type { Principle } from '../../types/portfolio'

interface AboutProps {
  highlights: string[]
  principles: Principle[]
}

function About({ highlights, principles }: AboutProps) {
  return (
    <section id="about" className="section-shell pb-12 pt-4 relative z-10">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <span className="comic-badge px-3 py-1 font-mono text-xs uppercase tracking-wider">
          <span>ORIGIN PANELS // WHO IS ROSHZEN?</span>
        </span>
        <span className="font-mono text-xs uppercase tracking-widest text-[#00f0ff]">
          CSE Student • Builder • Systems Mindset
        </span>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        {/* Left Comic Narrative & Beats */}
        <Reveal>
          <article className="comic-panel h-full rounded-2xl p-6 md:p-7 flex flex-col justify-between">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-white chromatic-text leading-tight">
                A CSE student building real projects while learning like an engineer.
              </h2>
              <p className="mt-4 text-base leading-7 text-slate-300">
                I am <strong className="text-white">Arun Roshan (RoshZen)</strong>. My focus is frontend engineering with{' '}
                <strong className="text-white underline decoration-[#00f0ff] decoration-2 underline-offset-4">
                  React, TypeScript, and Tailwind CSS
                </strong>
                , paired with Python, mobile apps (Flutter &amp; Jetpack Compose), and clean UI/UX architecture.
              </p>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {highlights.map((highlight, idx) => (
                <div
                  key={highlight}
                  className="rounded-xl border-2 border-[#00f0ff]/30 bg-[#0c0914]/90 p-3.5 shadow-[3px_3px_0px_var(--portfolio-accent,#ff1e56)] transition hover:-translate-y-0.5 hover:border-[#ffe600]"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold text-[#ffe600]">
                      BEAT #{String(idx + 1).padStart(2, '0')}
                    </span>
                    <CheckCircle2 className="text-[#00f0ff]" size={16} />
                  </div>
                  <p className="text-xs sm:text-sm leading-5 text-slate-100">{highlight}</p>
                </div>
              ))}
            </div>
          </article>
        </Reveal>

        {/* Right 2x2 Comic Principles Bento */}
        <Reveal delay={0.06}>
          <div className="grid h-full gap-4 sm:grid-cols-2">
            {principles.map((item, idx) => {
              const Icon = item.icon
              return (
                <div
                  key={item.label}
                  className="red-corner comic-panel group rounded-2xl p-5 flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="grid h-11 w-11 place-items-center rounded-xl border-2 border-[#00f0ff]/60 bg-[#0c0914] text-[#00f0ff] shadow-[3px_3px_0px_var(--portfolio-accent,#ff1e56)] transition duration-200 group-hover:bg-[#ffe600] group-hover:text-[#07060d] group-hover:border-[#07060d]">
                      <Icon size={20} />
                    </span>
                    <span className="font-mono text-[11px] font-bold text-slate-400">
                      0{idx + 1}
                    </span>
                  </div>
                  <div className="mt-4">
                    <h3 className="text-lg font-extrabold text-white transition-colors group-hover:text-[#ffe600]">
                      {item.label}
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-sm leading-6 text-slate-300">
                      Core standard driving architecture, visual clarity, and speed.
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export default About
