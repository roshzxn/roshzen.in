import Reveal from './Reveal'
import SectionHeader from './SectionHeader'
import type { ServiceItem } from '../types/portfolio'

interface ServicesProps {
  services: ServiceItem[]
}

function Services({ services }: ServicesProps) {
  return (
    <section id="services" className="section-shell py-14 md:py-20">
      <SectionHeader
        eyebrow="What Can I Build"
        title="Websites, apps, and digital ideas — built clean, fast, and ready to launch."
        text="From personal portfolios to app concepts and landing pages, here is the kind of work I love building as I grow as a developer."
      />

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {services.map((service, index) => {
          const Icon = service.icon
          return (
            <Reveal key={service.title} delay={index * 0.05}>
              <article className="service-card red-corner glass-panel group h-full rounded-2xl p-7">
                <div className="mb-6 flex items-center justify-between">
                  <span className="grid h-12 w-12 place-items-center rounded-xl border-2 border-[#00f0ff]/60 bg-[#0c0914] text-[#00f0ff] shadow-[3px_3px_0px_var(--portfolio-accent,#ff1e56)] transition duration-200 group-hover:bg-[#ffe600] group-hover:text-[#07060d] group-hover:border-[#07060d] group-hover:scale-105">
                    <Icon size={22} />
                  </span>
                  <span className="comic-badge px-2.5 py-0.5 font-mono text-xs uppercase">
                    <span>#0{index + 1}</span>
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-white transition-colors group-hover:text-[#ffe600]">{service.title}</h3>
                <p className="mt-3 leading-7 text-slate-300">{service.text}</p>
              </article>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}

export default Services
