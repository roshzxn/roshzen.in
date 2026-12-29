import Reveal from '../../components/Reveal'
import SectionHeader from './ClassicSectionHeader'
import Tilt3DCard from './Tilt3DCard'
import type { ServiceItem } from '../../types/portfolio'

interface ServicesProps {
  services: ServiceItem[]
  indexLabel?: string
}

function Services({ services, indexLabel = '06' }: ServicesProps) {
  return (
    <section id="services" className="section-shell py-16 sm:py-24 md:py-28">
      <SectionHeader
        indexLabel={indexLabel}
        eyebrow="What I Build"
        title="Websites, interfaces, and product concepts built cleanly."
        text="From personal portfolios to React landing pages and focused app UI prototypes."
      />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {services.map((service, index) => {
          const Icon = service.icon
          return (
            <Reveal key={service.title} delay={index * 0.05} className="h-full">
              <Tilt3DCard
                maxTilt={5}
                className="service-card glass-panel group flex h-full flex-col justify-between rounded-3xl p-7"
              >
                <div>
                  <div className="mb-8 flex items-center justify-between">
                    <span className="grid h-10 w-10 place-items-center rounded-full border border-white/[0.1] bg-white/[0.03] text-red-200 transition-colors duration-300 group-hover:border-red-300/45 group-hover:bg-red-400/10">
                      <Icon size={18} />
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-[#6e6b65]">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="font-serif-editorial text-[1.85rem] leading-tight text-[#f4f2ee]">
                    {service.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-[#9e9a92] sm:text-[0.95rem]">
                    {service.text}
                  </p>
                </div>
              </Tilt3DCard>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}

export default Services
