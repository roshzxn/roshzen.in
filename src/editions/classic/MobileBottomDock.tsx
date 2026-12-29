import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Briefcase, Cpu, Home, Mail, Terminal } from 'lucide-react'

const DOCK_ITEMS = [
  { id: 'home', label: 'Home', href: '#home', icon: Home },
  { id: 'console', label: 'CLI', href: '#console', icon: Terminal },
  { id: 'skills', label: 'Skills', href: '#skills', icon: Cpu },
  { id: 'projects', label: 'Work', href: '#projects', icon: Briefcase },
  { id: 'contact', label: 'Hire', href: '#contact', icon: Mail },
]

export default function MobileBottomDock() {
  const [active, setActive] = useState('home')

  useEffect(() => {
    const sections = DOCK_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    )
    if (sections.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible?.target?.id) {
          setActive(visible.target.id)
        }
      },
      { rootMargin: '-28% 0px -48% 0px', threshold: [0, 0.25, 0.5] }
    )

    sections.forEach((sec) => observer.observe(sec))
    return () => observer.disconnect()
  }, [])

  return (
    <nav
      aria-label="Quick mobile navigation"
      className="fixed inset-x-0 bottom-3.5 z-50 flex justify-center px-3 lg:hidden pointer-events-none"
    >
      <div className="mobile-dock-shell pointer-events-auto flex w-full max-w-[368px] items-center justify-between gap-1 rounded-2xl p-1.5">
        {DOCK_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = active === item.id
          return (
            <a
              key={item.id}
              href={item.href}
              onClick={() => setActive(item.id)}
              className={`relative flex flex-1 flex-col items-center justify-center gap-0.5 rounded-xl py-2 text-[10px] font-medium tracking-tight transition-colors ${
                isActive ? 'text-white' : 'text-[#8c93a3] active:text-white'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="mobile-dock-active"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 -z-10 rounded-xl border border-white/[0.16]"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(var(--portfolio-accent-rgb, 255, 92, 43), 0.28) 0%, rgba(var(--portfolio-accent-rgb, 255, 92, 43), 0.12) 100%)',
                    boxShadow:
                      'inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 6px 20px -6px rgba(var(--portfolio-accent-rgb, 255, 92, 43), 0.55)',
                  }}
                />
              )}
              <Icon
                size={16}
                style={{
                  color: isActive ? 'var(--portfolio-accent, #ff5c2b)' : 'currentColor',
                }}
              />
              <span className="font-mono text-[9px] uppercase tracking-[0.06em]">
                {item.label}
              </span>
            </a>
          )
        })}
      </div>
    </nav>
  )
}
