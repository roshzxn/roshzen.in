import { Check } from 'lucide-react'
import Reveal from '../../components/Reveal'
import SectionHeader from './ClassicSectionHeader'
import Tilt3DCard from './Tilt3DCard'
import type { Principle } from '../../types/portfolio'

interface AboutProps {
  highlights: string[]
  principles: Principle[]
}

function About({ highlights, principles }: AboutProps) {
  return (
    <section id="about" className="section-shell relative z-10 py-16 sm:py-24 md:py-28">
      <SectionHeader
        indexLabel="01"
        eyebrow="About"
        title="Building real software while sharpening every fundamental."
        text="I am Arun Roshan, also known as RoshZen. I learn by shipping practical websites, app ideas, UI concepts, and developer-focused tools that strengthen my engineering and product craft."
      />

      <div className="grid gap-6 lg:grid-cols-[1.08fr_0.92fr]">
        <Reveal>
          <Tilt3DCard maxTilt={3.5} className="glass-panel h-full rounded-3xl p-7 md:p-9">
            <p className="text-[1.02rem] leading-[1.85] text-[#c7c2b9] md:text-lg">
              My focus is frontend engineering with{' '}
              <strong className="font-semibold text-[#f4f2ee]">
                React, TypeScript, Tailwind CSS
              </strong>
              , and thoughtful UI/UX. I also practice Python, explore mobile app architectures, and
              build habits that translate directly into production software.
            </p>
            <p className="mt-5 text-[1.02rem] leading-[1.85] text-[#a19e97] md:text-lg">
              I care about interfaces that feel calm, purposeful, and fast — portfolios, developer
              tools, learning platforms, and interactive web experiences built to hold up on every
              screen.
            </p>

            <div className="mt-9 divide-y divide-white/[0.07] border-y border-white/[0.07]">
              {highlights.map((highlight, idx) => (
                <div key={highlight} className="flex items-center gap-4 py-4">
                  <span className="font-mono text-[11px] tabular-nums text-[#6e6b65]">
                    0{idx + 1}
                  </span>
                  <span className="flex-1 text-sm leading-6 text-[#dedad3] sm:text-[0.95rem]">
                    {highlight}
                  </span>
                  <Check size={15} className="shrink-0 text-red-300/90" />
                </div>
              ))}
            </div>
          </Tilt3DCard>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="grid h-full gap-4 sm:grid-cols-2">
            {principles.map((item, idx) => {
              const Icon = item.icon
              return (
                <Tilt3DCard
                  key={item.label}
                  maxTilt={5.5}
                  className="glass-panel group flex flex-col justify-between rounded-3xl p-6 sm:p-7"
                >
                  <div className="flex items-start justify-between">
                    <span className="grid h-10 w-10 place-items-center rounded-full border border-white/[0.1] bg-white/[0.03] text-red-200 transition-colors duration-300 group-hover:border-red-300/45 group-hover:bg-red-400/10">
                      <Icon size={18} />
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-[#6e6b65]">
                      0{idx + 1}
                    </span>
                  </div>
                  <div className="mt-10">
                    <h3 className="font-serif-editorial text-[1.65rem] leading-tight text-[#f4f2ee]">
                      {item.label}
                    </h3>
                    <p className="mt-2.5 text-sm leading-6 text-[#918d85]">
                      Guiding architecture, interface clarity, and dependable performance.
                    </p>
                  </div>
                </Tilt3DCard>
              )
            })}
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export default About
