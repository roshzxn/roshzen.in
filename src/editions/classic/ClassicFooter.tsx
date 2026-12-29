import { RoshZenMark, RoshZenWordmark } from '../../components/RoshZenLogo'
import type { SocialLink } from '../../types/portfolio'

interface FooterProps {
  socialLinks: SocialLink[]
}

function Footer({ socialLinks }: FooterProps) {
  return (
    <footer className="relative z-10 border-t border-white/[0.08] bg-[#08090c]/90 py-11 backdrop-blur-md lg:py-12">
      <div className="section-shell flex flex-col items-center justify-between gap-6 text-center md:flex-row md:pr-20 md:text-left">
        <div>
          <a
            href="#home"
            className="inline-flex items-center justify-center gap-2.5 md:justify-start"
            aria-label="RoshZen home"
          >
            <RoshZenMark className="h-6 w-auto shrink-0" />
            <RoshZenWordmark className="h-3 w-auto" />
          </a>
          <p className="mt-2.5 font-mono text-[11px] tracking-wide text-[#6d7484]">
            © {new Date().getFullYear()} Arun Roshan · Engineered with React 19, TypeScript &amp; Motion
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {socialLinks
            .filter((item) => item.href)
            .map((item) => {
              const Icon = item.icon
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target={item.href.startsWith('http') ? '_blank' : undefined}
                  rel={item.href.startsWith('http') ? 'noreferrer' : undefined}
                  className="grid h-9 w-9 place-items-center rounded-xl border border-white/[0.1] bg-white/[0.025] text-[#9aa0ae] transition duration-200 hover:-translate-y-0.5 hover:border-white/30 hover:text-white"
                  aria-label={item.label}
                >
                  <Icon size={16} />
                </a>
              )
            })}
        </div>
      </div>
    </footer>
  )
}

export default Footer
