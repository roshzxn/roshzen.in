import { CheckCircle2 } from 'lucide-react'
import Reveal from './Reveal'
import SectionHeader from './SectionHeader'
import type { Principle } from '../types/portfolio'

interface AboutProps {
  highlights: string[]
  principles: Principle[]
}

function About({ highlights, principles }: AboutProps) {
  return (
    <section id="about" className="section-shell py-14 md:py-20 relative z-10">
      <SectionHeader
        eyebrow="About"
        title="A CSE student building real projects while learning like an engineer."
        text="I am Arun Roshan, also known as RoshZen. I learn by building practical websites, app ideas, UI concepts, and developer-focused projects that improve my frontend, programming, and product thinking."
      />

      <div className="grid gap-6 lg:grid-cols-[1.08fr_0.92fr]">
        <Reveal>
          <article className="glass-panel h-full rounded-2xl p-6 md:p-8">
            <p className="text-lg leading-8 text-slate-300">
              My current focus is frontend development with <strong className="text-white font-semibold underline decoration-[#00f0ff] decoration-2 underline-offset-4">React, JavaScript, Tailwind CSS</strong>, and clean UI/UX. I also practice Python, explore app development ideas, and continuously refine the engineering fundamentals needed to build production-grade software.
            </p>
            <p className="mt-5 text-lg leading-8 text-slate-300">
              I specialize in crafting digital experiences that feel purposeful and fast: portfolios, developer tools, learning platforms, interactive web experiences, and scalable interfaces with responsive design.
            </p>

            <div className="mt-8 grid gap-3">
              {highlights.map((highlight) => (
                <div
                  key={highlight}
                  className="flex items-start gap-3 rounded-xl border-2 border-[#00f0ff]/30 bg-[#0c0914] p-4 shadow-[3px_3px_0px_var(--portfolio-accent,#ff1e56)] transition-all duration-200 hover:-translate-y-1 hover:border-[#ffe600]"
                >
                  <CheckCircle2 className="mt-1 shrink-0 text-[#00f0ff]" size={19} />
                  <span className="leading-7 text-slate-100">{highlight}</span>
                </div>
              ))}
            </div>
          </article>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="grid h-full gap-4 sm:grid-cols-2">
            {principles.map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.label}
                  className="red-corner glass-panel group rounded-2xl p-6 cursor-default"
                >
                  <span className="mb-5 grid h-12 w-12 place-items-center rounded-xl border-2 border-[#00f0ff]/60 bg-[#0c0914] text-[#00f0ff] shadow-[3px_3px_0px_var(--portfolio-accent,#ff1e56)] transition duration-200 group-hover:bg-[#ffe600] group-hover:text-[#07060d] group-hover:border-[#07060d] group-hover:scale-105">
                    <Icon size={22} />
                  </span>
                  <h3 className="text-xl font-bold text-white transition-colors group-hover:text-[#ffe600]">{item.label}</h3>
                  <p className="mt-3 leading-7 text-slate-300">
                    A core philosophy guiding architecture, clean design, and performance.
                  </p>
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
