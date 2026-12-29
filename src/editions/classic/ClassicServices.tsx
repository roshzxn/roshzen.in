import { useState } from 'react'
import { motion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import SectionHeader from './ClassicSectionHeader'
import type { ServiceItem } from '../../types/portfolio'

interface ServicesProps {
  services: ServiceItem[]
  indexLabel?: string
}

function Services({ services, indexLabel = '06' }: ServicesProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number>(0)

  return (
    <section id="services" className="section-shell py-16 sm:py-24 md:py-28">
      <SectionHeader
        indexLabel={indexLabel}
        eyebrow="What I Build"
        title="Websites, apps, and product prototypes built to launch."
        text="Hover or tap across the deck — from sleek portfolios to React web apps and mobile UI concepts."
      />

      <div className="grid gap-3.5 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
        {services.map((service, index) => {
          const Icon = service.icon
          const isHovered = hoveredIdx === index
          return (
            <div
              key={service.title}
              onMouseEnter={() => setHoveredIdx(index)}
              onClick={() => setHoveredIdx(index)}
              className="relative cursor-pointer rounded-[24px] p-1"
            >
              {/* Shared-element sliding hover / tap plate */}
              {isHovered && (
                <motion.div
                  layoutId="service-hover-plate"
                  transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                  className="pointer-events-none absolute inset-0 rounded-[24px] border"
                  style={{
                    borderColor: 'rgba(var(--portfolio-accent-rgb, 255, 92, 43), 0.58)',
                    background:
                      'linear-gradient(160deg, rgba(var(--portfolio-accent-rgb, 255, 92, 43), 0.16), rgba(20, 23, 32, 0.78) 60%)',
                    boxShadow: '0 16px 36px -18px rgba(var(--portfolio-accent-rgb, 255, 92, 43), 0.45)',
                  }}
                />
              )}

              <article className="k-card relative z-10 flex h-full flex-col justify-between rounded-[20px] p-5 sm:p-7">
                <div>
                  <div className="mb-8 flex items-center justify-between">
                    <span
                      className="grid h-11 w-11 place-items-center rounded-xl border border-white/[0.1] transition-colors duration-200"
                      style={{
                        background: isHovered
                          ? 'var(--portfolio-accent, #ff5c2b)'
                          : 'rgba(255,255,255,0.03)',
                        color: isHovered ? '#ffffff' : '#d6dae4',
                        borderColor: isHovered ? 'transparent' : 'rgba(255,255,255,0.1)',
                      }}
                    >
                      <Icon size={19} />
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[#5f6675]">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-bold tracking-tight text-white">
                    {service.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-[#9aa0ae] sm:text-[0.95rem]">
                    {service.text}
                  </p>
                </div>

                <div className="mt-7 flex items-center justify-between border-t border-white/[0.07] pt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-[#7e8494]">
                  <span>Custom Build</span>
                  <ArrowUpRight
                    size={14}
                    className={`transition-transform duration-200 ${
                      isHovered ? '-translate-y-0.5 translate-x-0.5 text-white' : ''
                    }`}
                  />
                </div>
              </article>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default Services
