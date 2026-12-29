import { ArrowUpRight, CheckCircle2, Loader2, Send, XCircle } from 'lucide-react'
import Reveal from '../../components/Reveal'
import SectionHeader from './ClassicSectionHeader'
import { useContactForm } from '../../hooks/useContactForm'
import type { SocialLink } from '../../types/portfolio'

interface ContactProps {
  socialLinks: SocialLink[]
  indexLabel?: string
}

function Contact({ socialLinks, indexLabel = '07' }: ContactProps) {
  const { form, status, errorMsg, handleChange, handleSubmit } = useContactForm()

  return (
    <section id="contact" className="section-shell relative z-10 py-16 sm:py-24 md:py-28">
      <SectionHeader
        indexLabel={indexLabel}
        eyebrow="Contact"
        title="Have an idea, project, or collaboration? Let's talk."
        text="Send a message straight to my inbox and I'll reply promptly."
      />

      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <Reveal>
          <div className="glass-panel h-full rounded-3xl p-7 md:p-9">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-red-300/90">
              Start a conversation
            </p>
            <h3 className="font-serif-editorial mt-3 text-[2.25rem] leading-[1.06] text-[#f4f2ee] sm:text-[2.65rem]">
              Let's build something <em className="italic text-red-200">worth</em> shipping.
            </h3>
            <p className="mt-4 text-sm leading-[1.8] text-[#a19e97] sm:text-[0.96rem]">
              Open to portfolio websites, React web apps, student project collaborations, and
              thoughtful freelance builds.
            </p>

            <div className="mt-9 divide-y divide-white/[0.07] border-y border-white/[0.07]">
              {socialLinks.map((item) => {
                const Icon = item.icon
                const content = (
                  <>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/[0.1] bg-white/[0.03] text-red-200 transition-colors group-hover:border-red-300/50 group-hover:bg-red-400/10">
                      <Icon size={16} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-[#f4f2ee]">{item.label}</span>
                      <span className="block truncate font-mono text-xs text-[#8d8981]">
                        {item.handle}
                      </span>
                    </span>
                    {item.href && (
                      <ArrowUpRight
                        className="ml-auto shrink-0 text-[#6e6b65] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#f4f2ee]"
                        size={16}
                      />
                    )}
                  </>
                )

                if (!item.href) {
                  return (
                    <div key={item.label} className="flex items-center gap-4 py-4">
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
                    className="group flex items-center gap-4 py-4 transition-colors"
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
            className="glass-panel flex h-full flex-col rounded-3xl p-7 md:p-9"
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
              <label className="grid gap-2 text-xs font-mono uppercase tracking-[0.14em] text-[#a19e97]">
                <span>
                  Name <span className="text-red-300">*</span>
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
              <label className="grid gap-2 text-xs font-mono uppercase tracking-[0.14em] text-[#a19e97]">
                <span>
                  Email <span className="text-red-300">*</span>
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

            <label className="mt-5 grid gap-2 text-xs font-mono uppercase tracking-[0.14em] text-[#a19e97]">
              <span>Project Type</span>
              <select
                name="projectType"
                value={form.projectType}
                onChange={handleChange}
                className="contact-input font-sans normal-case tracking-normal"
                disabled={status === 'loading'}
              >
                <option value="Portfolio website">Portfolio website</option>
                <option value="React app idea">React app idea</option>
                <option value="Web Applications">Web Applications</option>
                <option value="Student project">Student project</option>
                <option value="Creative design idea">Creative design idea</option>
                <option value="Other">Other</option>
              </select>
            </label>

            <label className="mt-5 flex flex-1 flex-col gap-2 text-xs font-mono uppercase tracking-[0.14em] text-[#a19e97]">
              <span>
                Message <span className="text-red-300">*</span>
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
              className="classic-btn-primary mt-7 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold tracking-tight disabled:cursor-not-allowed disabled:opacity-60"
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
    </section>
  )
}

export default Contact
