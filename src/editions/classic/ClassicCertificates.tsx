import { useState, useMemo, useRef, type MouseEvent } from 'react'
import { motion } from 'motion/react'
import {
  ExternalLink,
  Eye,
  Calendar,
  Building2,
  FileCheck,
  Copy,
  Check,
  ShieldCheck,
  Award,
} from 'lucide-react'
import Reveal from '../../components/Reveal'
import CertificateInspectModal from '../../components/CertificateInspectModal'
import { sanitizeSafeUrl } from '../../utils/urlUtils'
import SectionHeader from './ClassicSectionHeader'
import SectionWatermark from './SectionWatermark'
import type { CertificateItem } from '../../types/portfolio'

export type { CertificateItem }

interface CertificatesProps {
  certificates?: CertificateItem[]
}

export default function Certificates({ certificates = [] }: CertificatesProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const [selectedIssuer, setSelectedIssuer] = useState('ALL')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [inspectCert, setInspectCert] = useState<{ cert: CertificateItem; index: number } | null>(
    null
  )

  const activeCerts = useMemo(
    () =>
      certificates
        .filter((c) => c.is_active !== false)
        .sort((a, b) => (a.position || 0) - (b.position || 0)),
    [certificates]
  )

  if (activeCerts.length === 0) {
    return null
  }

  const issuers = [
    'ALL',
    ...new Set(activeCerts.map((c) => c.issuer).filter((val): val is string => Boolean(val))),
  ]

  const filteredCerts =
    selectedIssuer === 'ALL'
      ? activeCerts
      : activeCerts.filter((c) => c.issuer === selectedIssuer)

  const handleCopyCredential = (id?: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault()
      e.stopPropagation()
    }
    if (!id) return
    navigator.clipboard.writeText(id)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const handleSpotlight = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`)
  }

  return (
    <section id="certificates" ref={sectionRef} className="section-shell relative z-10 py-16 sm:py-24 md:py-28">
      <SectionWatermark
        targetRef={sectionRef}
        words={['VERIFIED', 'LEARNED', 'CERTIFIED', 'GROWTH', 'PROOF']}
        echoWords={['CREDENTIALS', 'MILESTONES']}
        direction="normal"
      />
      <div className="relative z-10">
      <SectionHeader
        indexLabel="04"
        eyebrow="Credentials"
        title="Verified certifications and learning milestones."
        text="Formal coursework, specializations, and verified credentials backing my software engineering foundation."
      />

      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#8d94a5]">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <strong className="font-semibold tabular-nums text-white">{activeCerts.length}</strong>{' '}
            Verified
          </span>
          <span className="text-white/15">|</span>
          <span className="inline-flex items-center gap-1.5 text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Authenticated
          </span>
        </div>

        {issuers.length > 2 && (
          <div className="isolate flex flex-wrap items-center gap-1.5">
            {issuers.map((issuer) => {
              const count =
                issuer === 'ALL'
                  ? activeCerts.length
                  : activeCerts.filter((c) => c.issuer === issuer).length
              const isActive = selectedIssuer === issuer

              return (
                <button
                  key={issuer}
                  type="button"
                  onClick={() => setSelectedIssuer(issuer)}
                  className={`relative flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[11px] transition-colors ${
                    isActive ? 'font-semibold text-[#08090c]' : 'text-[#9aa0ae] hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="cert-filter-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 z-0 rounded-full bg-[#f5f6f8]"
                    />
                  )}
                  {!isActive && (
                    <span className="absolute inset-0 z-0 rounded-full border border-white/[0.09]" />
                  )}
                  <span className="relative z-10">{issuer}</span>
                  <span className="relative z-10 text-[10px] tabular-nums opacity-70">{count}</span>
                </button>
              )
            })}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2 lg:gap-7">
        {filteredCerts.map((cert, index) => {
          const viewCertificateLink = sanitizeSafeUrl(
            cert.viewUrl || cert.certificateImage || cert.verifyUrl || cert.verification_url,
            { allowRelative: true }
          )
          const verifyLink = sanitizeSafeUrl(cert.verifyUrl || cert.verification_url, {
            allowRelative: true,
          })
          const certImageSrc = sanitizeSafeUrl(cert.certificateImage, { allowRelative: true })
          const credId = cert.credentialId || cert.credential_id
          const certDate = cert.date || cert.issue_date
          const certAbout = cert.about || cert.description
          const certSkills = cert.skills || cert.skills_covered

          return (
            <Reveal key={cert.id || cert.title} delay={index * 0.05} className="h-full">
              <article
                onMouseMove={handleSpotlight}
                className="k-card k-spotlight-card k-foil-sweep group flex h-full flex-col justify-between rounded-[26px] p-6 sm:p-8"
              >
                <div className="relative z-10 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-4">
                    <p
                      className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] tabular-nums"
                      style={{ color: 'var(--portfolio-accent, #e50914)' }}
                    >
                      Cert {String(index + 1).padStart(2, '0')}
                    </p>
                    <div className="flex items-center gap-2">
                      {cert.featured && (
                        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#d6dae4]">
                          Featured
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/[0.08] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-emerald-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        Verified
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <span
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/[0.1] bg-white/[0.04]"
                      style={{ color: 'var(--portfolio-accent, #e50914)' }}
                    >
                      <Award size={18} />
                    </span>
                    <h3 className="font-display text-2xl font-bold leading-snug tracking-tight text-white sm:text-[1.7rem]">
                      {cert.title}
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] font-mono text-xs sm:grid-cols-3">
                    <div className="flex min-w-0 items-center gap-2.5 bg-[#0b0d12] p-3.5">
                      <Building2 className="h-3.5 w-3.5 shrink-0 text-[#7e8494]" />
                      <div className="min-w-0 flex-1">
                        <span className="block text-[9px] uppercase tracking-[0.16em] text-[#5f6675]">
                          Issuer
                        </span>
                        <span className="block truncate text-xs text-[#e4e7ee]">
                          {cert.issuer || 'Accredited Org'}
                        </span>
                      </div>
                    </div>

                    <div className="flex min-w-0 items-center gap-2.5 bg-[#0b0d12] p-3.5">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-[#7e8494]" />
                      <div className="min-w-0 flex-1">
                        <span className="block text-[9px] uppercase tracking-[0.16em] text-[#5f6675]">
                          Issued
                        </span>
                        <span className="block truncate text-xs text-[#e4e7ee]">
                          {certDate || 'Completed'}
                        </span>
                      </div>
                    </div>

                    <div className="flex min-w-0 items-center justify-between gap-2 bg-[#0b0d12] p-3.5">
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <FileCheck className="h-3.5 w-3.5 shrink-0 text-[#7e8494]" />
                        <div className="min-w-0 flex-1">
                          <span className="block text-[9px] uppercase tracking-[0.16em] text-[#5f6675]">
                            ID
                          </span>
                          <span className="block truncate text-[11px] text-[#e4e7ee]">
                            {credId || 'Logged'}
                          </span>
                        </div>
                      </div>
                      {credId && (
                        <button
                          type="button"
                          onClick={(e) => handleCopyCredential(credId, e)}
                          className="shrink-0 cursor-pointer rounded-lg p-1.5 text-[#7e8494] transition hover:bg-white/10 hover:text-white"
                          title="Copy Credential ID"
                          aria-label="Copy Credential ID"
                        >
                          {copiedId === credId ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {certAbout && <p className="text-sm leading-7 text-[#9aa0ae]">{certAbout}</p>}

                  {certSkills && certSkills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {certSkills.map((skill, sIdx) => (
                        <span
                          key={sIdx}
                          className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-[#c5cad6]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}

                  {certImageSrc && (
                    <button
                      type="button"
                      onClick={() => setInspectCert({ cert, index })}
                      className="group/doc relative block w-full cursor-pointer overflow-hidden rounded-2xl border border-white/[0.09] bg-[#08090c] text-left transition-colors hover:border-white/25"
                      title="Click to inspect full certificate details"
                    >
                      <div className="relative h-44 w-full overflow-hidden sm:h-52">
                        <img
                          src={certImageSrc}
                          alt={cert.title}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover object-center opacity-85 transition-transform duration-500 group-hover/doc:scale-105 group-hover/doc:opacity-100"
                        />
                        <div className="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-[#08090c]/90 via-[#08090c]/20 to-transparent p-3.5">
                          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#e4e7ee]">
                            Preview Document
                          </span>
                          <span className="grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-[#08090c]/80 text-white">
                            <Eye size={14} />
                          </span>
                        </div>
                      </div>
                    </button>
                  )}
                </div>

                <div className="relative z-10 mt-7 flex flex-col gap-2.5 border-t border-white/[0.08] pt-5 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setInspectCert({ cert, index })}
                    className="k-btn-secondary inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-medium tracking-tight sm:flex-1"
                  >
                    <Eye size={14} />
                    <span>{viewCertificateLink ? 'Preview' : 'Inspect Details'}</span>
                  </button>

                  {verifyLink ? (
                    <a
                      href={verifyLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="k-btn-primary inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold tracking-tight sm:flex-1"
                    >
                      <ShieldCheck size={14} />
                      <span>Verify</span>
                      <ExternalLink size={12} className="opacity-75" />
                    </a>
                  ) : (
                    <div className="inline-flex w-full items-center justify-center rounded-full border border-white/[0.08] px-4 py-2.5 font-mono text-[11px] text-[#5f6675] sm:flex-1">
                      Verification on Request
                    </div>
                  )}
                </div>
              </article>
            </Reveal>
          )
        })}
      </div>

      <CertificateInspectModal
        certificate={inspectCert?.cert || null}
        index={inspectCert?.index ?? 0}
        variant="classic"
        onClose={() => setInspectCert(null)}
      />
      </div>
    </section>
  )
}
