import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { ArrowUpRight, Check, CheckCircle2, Copy, Loader2, Send, XCircle } from 'lucide-react'
import Reveal from '../../components/Reveal'
import SectionHeader from './ClassicSectionHeader'
import SectionWatermark from './SectionWatermark'
import { useContactForm } from '../../hooks/useContactForm'
import { SELECT_PROJECT_TYPE_EVENT } from '../../utils/portfolioEvents'
import type { SocialLink } from '../../types/portfolio'

interface ContactProps {
  socialLinks: SocialLink[]
  indexLabel?: string
}

function Contact({ socialLinks, indexLabel = '07' }: ContactProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const [preselectedType, setPreselectedType] = useState<string | undefined>(undefined)
  const [highlightSelect, setHighlightSelect] = useState(false)
  const { form, status, errorMsg, handleChange, handleSubmit } = useContactForm(preselectedType)
  const [copiedEmail, setCopiedEmail] = useState(false)

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const handleSelectProjectType = (e: Event) => {
      const nextType = (e as CustomEvent<{ projectType?: string }>).detail?.projectType
      if (!nextType) return
      setPreselectedType(nextType)
      setHighlightSelect(true)
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => setHighlightSelect(false), 1600)
    }

    window.addEventListener(SELECT_PROJECT_TYPE_EVENT, handleSelectProjectType)
    return () => {
      window.removeEventListener(SELECT_PROJECT_TYPE_EVENT, handleSelectProjectType)
      if (timer) clearTimeout(timer)
    }
  }, [])

  const emailItem = socialLinks.find((item) => item.label.toLowerCase() === 'email')

  const handleCopyEmail = () => {
    const email = emailItem?.handle || 'arunroshan1003@gmail.com'
    navigator.clipboard?.writeText(email)
    setCopiedEmail(true)
    setTimeout(() => setCopiedEmail(false), 2000)
  }

  const handleSpotlight = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`)
  }

  return (
    <section id="contact" ref={sectionRef} className="section-shell relative z-10 py-16 sm:py-24 md:py-28">
      <SectionWatermark
        targetRef={sectionRef}
        words={['CONNECT', 'CREATE', 'COLLABORATE', 'REACH', 'BUILD']}
        echoWords={['INBOX', 'CHENNAI', 'INDIA']}
        direction="reverse"
      />
      <div className="relative z-10">
      <SectionHeader
        indexLabel={indexLabel}
        eyebrow="Contact"
        title="Ready to build something sharp? Let's talk."
        text="Drop a message straight into my inbox or copy my email directly."
      />

      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <Reveal className="h-full">
          <div
            onMouseMove={handleSpotlight}
            className="k-card k-spotlight-card flex h-full flex-col justify-between rounded-[26px] p-7 md:p-9"
          >
            <div className="relative z-10">
              <p
                className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em]"
                style={{ color: 'var(--portfolio-accent, #e50914)' }}
              >
                Direct Line
              </p>
              <h3 className="font-display mt-3 text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
                Open for collaborations &amp; freelance builds.
              </h3>
              <p className="mt-4 text-sm leading-[1.8] text-[#9aa0ae] sm:text-[0.96rem]">
                Web applications, standout portfolios, React UI systems, and student or startup
                product ideas.
              </p>

              {/* One-Click Copy Email Card */}
              <button
                type="button"
                onClick={handleCopyEmail}
                className="mt-7 flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-white/[0.12] bg-white/[0.035] px-4 py-3.5 text-left transition hover:border-white/25 hover:bg-white/[0.06]"
              >
                <div className="min-w-0">
                  <span className="block font-mono text-[9px] uppercase tracking-[0.2em] text-[#6d7484]">
                    Click to Copy Email
                  </span>
                  <span className="mt-0.5 block truncate font-mono text-xs text-white sm:text-sm">
                    {emailItem?.handle || 'arunroshan1003@gmail.com'}
                  </span>
                </div>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/[0.1] bg-black/30 text-[#e4e7ee]">
                  {copiedEmail ? (
                    <Check size={15} className="text-emerald-400" />
                  ) : (
                    <Copy size={15} />
                  )}
                </span>
              </button>
            </div>

            <div className="relative z-10 mt-8 divide-y divide-white/[0.07] border-t border-white/[0.07]">
              {socialLinks.map((item) => {
                const Icon = item.icon
                const content = (
                  <>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/[0.1] bg-white/[0.03] text-[#d6dae4] transition-colors group-hover:border-white/30 group-hover:text-white">
                      <Icon size={16} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-white">{item.label}</span>
                      <span className="block truncate font-mono text-xs text-[#7e8494]">
                        {item.handle}
                      </span>
                    </span>
                    {item.href && (
                      <ArrowUpRight
                        className="ml-auto shrink-0 text-[#5f6675] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white"
                        size={16}
                      />
                    )}
                  </>
                )

                if (!item.href) {
                  return (
                    <div key={item.label} className="flex items-center gap-4 py-3.5">
                      {content}
                    </div>
                  )
                }

                return (
                  <a
                    key={item.label}
                    href={item.href}
                    target={item.href.startsWith('http') ? '_blank' : undefined}
                    rel={item.href.startsWith('http') ? 'noreferrer' : undefined}
                    className="group flex items-center gap-4 py-3.5 transition-colors"
                  >
                    {content}
                  </a>
                )
              })}
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.08} className="h-full">
          <form
            className="k-card flex h-full flex-col rounded-[26px] p-7 md:p-9"
            onSubmit={handleSubmit}
            noValidate
          >
            {status === 'success' && (
              <div className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.08] p-4 text-emerald-300">
                <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-400" />
                <span className="text-sm font-medium leading-6">
                  Message sent — I'll get back to you soon.
                </span>
              </div>
            )}
            {status === 'error' && (
              <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-400/35 bg-red-500/[0.08] p-4 text-red-200">
                <XCircle size={18} className="mt-0.5 shrink-0 text-red-300" />
                <span className="text-sm font-medium leading-6">{errorMsg}</span>
              </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="grid gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#8d94a5]">
                <span>
                  Name <span style={{ color: 'var(--portfolio-accent, #e50914)' }}>*</span>
                </span>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your name"
                  className="contact-input font-sans normal-case tracking-normal"
                  autoComplete="name"
                  required
                  disabled={status === 'loading'}
                />
              </label>
              <label className="grid gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#8d94a5]">
                <span>
                  Email <span style={{ color: 'var(--portfolio-accent, #e50914)' }}>*</span>
                </span>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="contact-input font-sans normal-case tracking-normal"
                  autoComplete="email"
                  required
                  disabled={status === 'loading'}
                />
              </label>
            </div>

            <label className="mt-5 grid gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#8d94a5]">
              <span>Project Type</span>
              <select
                name="projectType"
                value={form.projectType}
                onChange={handleChange}
                className="contact-input font-sans normal-case tracking-normal"
                style={
                  highlightSelect
                    ? {
                        borderColor: 'var(--portfolio-accent, #e50914)',
                        boxShadow:
                          '0 0 0 3px rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.24)',
                      }
                    : undefined
                }
                disabled={status === 'loading'}
              >
                <option value="Portfolio website">Portfolio website</option>
                <option value="React app idea">React app idea</option>
                <option value="Web Applications">Web Applications</option>
                <option value="Student project">Student project</option>
                <option value="Video & Photo Editing">Video &amp; Photo Editing</option>
                <option value="Live Broadcast Setup">Live Broadcast Setup</option>
                <option value="Creative design idea">Creative design idea</option>
                <option value="Other">Other</option>
              </select>
            </label>

            <label className="mt-5 flex flex-1 flex-col gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#8d94a5]">
              <span>
                Message <span style={{ color: 'var(--portfolio-accent, #e50914)' }}>*</span>
              </span>
              <textarea
                name="message"
                value={form.message}
                onChange={handleChange}
                rows={6}
                placeholder="Tell me about your idea or project..."
                className="contact-input min-h-[150px] flex-1 resize-none font-sans normal-case tracking-normal"
                required
                disabled={status === 'loading'}
              />
            </label>

            <button
              type="submit"
              disabled={status === 'loading'}
              className="k-btn-accent mt-7 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-4 text-sm font-semibold tracking-tight disabled:cursor-not-allowed disabled:opacity-60"
            >
              {status === 'loading' ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Sending…
                </>
              ) : (
                <>
                  <Send size={15} />
                  Send Message
                </>
              )}
            </button>
          </form>
        </Reveal>
      </div>
      </div>
    </section>
  )
}

export default Contact
