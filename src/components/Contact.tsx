import { useState } from 'react'
import { ArrowUpRight, CheckCircle2, Loader2, Send, XCircle } from 'lucide-react'
import emailjs from '@emailjs/browser'
import Reveal from './Reveal'
import SectionHeader from './SectionHeader'
import { saveSubmission } from '../private-links/lib/submissionService'
import { resolveApiBaseUrl } from '../utils/urlUtils'
import type { SocialLink } from '../types/portfolio'

interface FormState {
  name: string
  email: string
  projectType: string
  message: string
}

const INITIAL: FormState = {
  name: '',
  email: '',
  projectType: 'Portfolio website',
  message: '',
}

interface ContactProps {
  socialLinks: SocialLink[]
}

function Contact({ socialLinks }: ContactProps) {
  const [form, setForm] = useState<FormState>(INITIAL)
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const trimmedName = form.name.trim()
    const trimmedEmail = form.email.trim()
    const trimmedMessage = form.message.trim()
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setErrorMsg('Please complete all required fields.')
      setStatus('error')
      return
    }
    if (!emailRegex.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.')
      setStatus('error')
      return
    }

    setStatus('loading')
    setErrorMsg('')

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID || 'service_eo8uktg'
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || 'template_mlzrdgm'
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || 'rhqTqDs_ZjQQv3mBy'

    const { apiUrl, shouldSkip } = resolveApiBaseUrl(import.meta.env.VITE_API_URL)

    const sendToBackend = async () => {
      if (shouldSkip) return null
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 3500)
      try {
        const res = await fetch(`${apiUrl}/api/contact`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: trimmedName,
            email: trimmedEmail,
            projectType: form.projectType,
            message: trimmedMessage,
          }),
          signal: controller.signal,
        })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      } finally {
        clearTimeout(timeoutId)
      }
    }

    const [inboxResult, emailResult, backendResult] = await Promise.allSettled([
      saveSubmission({
        name: trimmedName,
        email: trimmedEmail,
        projectType: form.projectType,
        message: trimmedMessage,
      }),
      emailjs.send(
        serviceId,
        templateId,
        {
          from_name: trimmedName,
          from_email: trimmedEmail,
          project_type: form.projectType,
          message: trimmedMessage,
          to_name: 'Arun',
        },
        publicKey
      ),
      sendToBackend(),
    ])

    if (emailResult.status === 'rejected') {
      console.error('EmailJS Error:', emailResult.reason)
      const savedSomewhere =
        inboxResult.status === 'fulfilled' ||
        (backendResult.status === 'fulfilled' && backendResult.value !== null)
      setErrorMsg(
        savedSomewhere
          ? 'Saved to portfolio inbox, but email delivery failed. Please check your connection or email arunroshan1003@gmail.com directly.'
          : 'Could not send the message. Please check your connection and try again.'
      )
      setStatus('error')
      return
    }

    setStatus('success')
    setForm(INITIAL)

    setTimeout(() => {
      setStatus((s) => (s !== 'error' ? 'idle' : s))
    }, 5000)
  }

  return (
    <section id="contact" className="section-shell py-14 md:py-20 relative z-10">
      <SectionHeader
        eyebrow="Contact"
        title="Have an idea, project, or collaboration? Send a message."
        text="Fill in the form and your message will be sent directly to my inbox. I'll get back to you promptly."
      />

      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <Reveal>
          <div className="glass-panel h-full rounded-2xl p-6 md:p-8">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#00f0ff] font-bold">
              SIGNAL TRANSMISSION
            </p>
            <h3 className="mt-3 text-3xl font-black text-white chromatic-text">Let's build something bold.</h3>
            <p className="mt-4 leading-8 text-slate-300">
              I am open to student project websites, portfolio pages, React app ideas, freelance
              builds, and creative digital work that helps me grow as a software engineer.
            </p>

            <div className="mt-8 grid gap-3">
              {socialLinks.map((item) => {
                const Icon = item.icon
                const content = (
                  <>
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2 border-[#00f0ff]/60 bg-[#0c0914] text-[#00f0ff] shadow-[2px_2px_0px_var(--portfolio-accent,#ff1e56)] transition-colors group-hover:bg-[#ffe600] group-hover:text-[#07060d] group-hover:border-[#07060d]">
                      <Icon size={20} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-white">{item.label}</span>
                      <span className="block truncate text-sm text-slate-400">{item.handle}</span>
                    </span>
                    {item.href && <ArrowUpRight className="ml-auto shrink-0 text-[#00f0ff] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" size={18} />}
                  </>
                )

                if (!item.href) {
                  return (
                    <div
                      key={item.label}
                      className="flex items-center gap-4 rounded-xl border-2 border-[#00f0ff]/25 bg-[#0c0914]/80 p-4 transition-colors duration-200"
                    >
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
                    className="group flex items-center gap-4 rounded-xl border-2 border-[#00f0ff]/25 bg-[#0c0914]/80 p-4 shadow-[3px_3px_0px_rgba(var(--portfolio-accent-rgb,255,30,86),0.45)] transition-all duration-200 hover:-translate-y-1 hover:border-[#ffe600]"
                  >
                    {content}
                  </a>
                )
              })}
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <form className="glass-panel rounded-2xl p-6 md:p-8" onSubmit={handleSubmit} noValidate>
            {/* Success banner */}
            {status === 'success' && (
              <div className="mb-6 flex items-start gap-3 rounded-2xl border border-green-500/30 bg-green-500/10 p-4 text-green-300 animate-fadeIn">
                <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-green-400" />
                <span className="text-sm font-medium leading-6">
                  Message sent! I'll get back to you soon. 🎉
                </span>
              </div>
            )}
            {status === 'error' && (
              <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-500/40 bg-red-500/10 p-4 text-red-300 animate-fadeIn">
                <XCircle size={20} className="mt-0.5 shrink-0 text-red-400" />
                <span className="text-sm font-medium leading-6">{errorMsg}</span>
              </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="grid gap-2 text-sm font-semibold text-slate-200">
                Name <span className="text-red-400">*</span>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your name"
                  className="contact-input"
                  autoComplete="name"
                  required
                  disabled={status === 'loading'}
                />
              </label>
              <label className="grid gap-2 text-sm font-semibold text-slate-200">
                Email <span className="text-red-400">*</span>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="contact-input"
                  autoComplete="email"
                  required
                  disabled={status === 'loading'}
                />
              </label>
            </div>

            <label className="mt-5 grid gap-2 text-sm font-semibold text-slate-200">
              Project Type
              <select
                name="projectType"
                value={form.projectType}
                onChange={handleChange}
                className="contact-input text-slate-200"
                disabled={status === 'loading'}
              >
                <option value="Portfolio website" className="bg-[#0c0914] text-slate-100">Portfolio website</option>
                <option value="React app idea" className="bg-[#0c0914] text-slate-100">React app idea</option>
                <option value="Web Applications" className="bg-[#0c0914] text-slate-100">Web Applications</option>
                <option value="Student project" className="bg-[#0c0914] text-slate-100">Student project</option>
                <option value="Creative design idea" className="bg-[#0c0914] text-slate-100">Creative design idea</option>
                <option value="Other" className="bg-[#0c0914] text-slate-100">Other</option>
              </select>
            </label>

            <label className="mt-5 grid gap-2 text-sm font-semibold text-slate-200">
              Message <span className="text-red-400">*</span>
              <textarea
                name="message"
                value={form.message}
                onChange={handleChange}
                rows={6}
                placeholder="Tell me about your idea or project..."
                className="contact-input resize-none"
                required
                disabled={status === 'loading'}
              />
            </label>

            <button
              type="submit"
              disabled={status === 'loading'}
              className="comic-btn-primary mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-4 font-extrabold uppercase tracking-wider text-white active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 cursor-pointer"
            >
              {status === 'loading' ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Sending…
                </>
              ) : (
                <>
                  <Send size={18} />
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
