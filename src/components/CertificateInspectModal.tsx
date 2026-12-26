import { useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'motion/react'
import {
  Award,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileCheck,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react'
import { sanitizeSafeUrl } from '../utils/urlUtils'
import { useModalEscapeAndLock } from '../hooks/useModalEscapeAndLock'
import type { PortfolioUiEdition } from '../utils/portfolioEvents'
import type { CertificateItem } from '../types/portfolio'

interface CertificateInspectModalProps {
  certificate: CertificateItem | null
  index: number
  variant: PortfolioUiEdition
  onClose: () => void
}

/**
 * Shared credential lightbox modal for viewing certificate artwork, credential metadata,
 * skills covered, copyable credential ID, and sanitized verification links.
 */
export default function CertificateInspectModal({
  certificate,
  index,
  variant,
  onClose,
}: CertificateInspectModalProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null)
  useModalEscapeAndLock(Boolean(certificate), onClose)

  const isComic = variant === 'spiderverse'
  const viewCertificateLink = certificate
    ? sanitizeSafeUrl(
        certificate.viewUrl ||
          certificate.certificateImage ||
          certificate.verifyUrl ||
          certificate.verification_url,
        { allowRelative: true }
      )
    : null
  const verifyLink = certificate
    ? sanitizeSafeUrl(certificate.verifyUrl || certificate.verification_url, {
        allowRelative: true,
      })
    : null
  const certImageSrc = certificate?.certificateImage
    ? sanitizeSafeUrl(certificate.certificateImage, { allowRelative: true })
    : null
  const credId = certificate?.credentialId || certificate?.credential_id
  const certDate = certificate?.date || certificate?.issue_date
  const certAbout = certificate?.about || certificate?.description
  const certSkills = certificate?.skills || certificate?.skills_covered

  const handleCopy = () => {
    if (!credId || typeof navigator === 'undefined') return
    navigator.clipboard?.writeText(credId).catch(() => {})
    setCopiedId(credId)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const modalTree = (
    <AnimatePresence>
      {certificate && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/82 p-4 backdrop-blur-md"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={`${certificate.title} Credential Viewer`}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className={
              isComic
                ? 'comic-panel relative w-full max-w-3xl overflow-hidden rounded-2xl bg-[#0b0816] p-5 sm:p-8'
                : 'glass-panel relative w-full max-w-3xl overflow-hidden rounded-3xl border border-red-400/25 bg-[#09090d]/95 p-5 sm:p-8 shadow-[0_28px_100px_rgba(0,0,0,0.68)]'
            }
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/15 pb-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {isComic ? (
                    <span className="comic-badge px-2.5 py-0.5 font-mono text-[11px] uppercase">
                      <span>CERT LOG #{String(index + 1).padStart(2, '0')}</span>
                    </span>
                  ) : (
                    <span className="classic-eyebrow rounded-full px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-red-200 tabular-nums">
                      Credential {String(index + 1).padStart(2, '0')}
                    </span>
                  )}

                  {certificate.featured && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-amber-300">
                      <Sparkles className="w-2.5 h-2.5" />
                      Featured
                    </span>
                  )}

                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-emerald-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Verified
                  </span>
                </div>

                <h3
                  className={
                    isComic
                      ? 'mt-3 text-xl sm:text-3xl font-black text-white chromatic-text'
                      : 'font-display mt-3 text-xl sm:text-3xl font-extrabold tracking-tight text-white'
                  }
                >
                  {certificate.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={onClose}
                className={
                  isComic
                    ? 'grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/5 text-slate-300 hover:border-[#ffe600] hover:text-[#ffe600] transition cursor-pointer'
                    : 'grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-red-400/20 bg-white/5 text-slate-300 hover:border-red-400/60 hover:bg-red-500/15 hover:text-white transition cursor-pointer'
                }
                aria-label="Close certificate preview"
              >
                <X size={18} />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="mt-5 space-y-5 max-h-[68vh] overflow-y-auto pr-1">
              {certImageSrc && (
                <div
                  className={
                    isComic
                      ? 'overflow-hidden rounded-xl border-2 border-[#00f0ff]/40 bg-black/70'
                      : 'overflow-hidden rounded-2xl border border-red-400/20 bg-black/70'
                  }
                >
                  <img
                    src={certImageSrc}
                    alt={certificate.title}
                    className="max-h-[360px] w-full object-contain mx-auto bg-[#050508]"
                  />
                </div>
              )}

              {/* Metadata Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-black/45 p-3.5 font-mono text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Building2
                    className={`w-4 h-4 shrink-0 ${isComic ? 'text-[#00f0ff]' : 'text-red-400'}`}
                  />
                  <div className="min-w-0">
                    <span className="block text-[10px] uppercase text-slate-500">Issuer</span>
                    <span className="block truncate font-semibold text-slate-200">
                      {certificate.issuer || 'Accredited Org'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 min-w-0">
                  <Calendar
                    className={`w-4 h-4 shrink-0 ${isComic ? 'text-[#00f0ff]' : 'text-red-400'}`}
                  />
                  <div className="min-w-0">
                    <span className="block text-[10px] uppercase text-slate-500">Date</span>
                    <span className="block truncate font-semibold text-slate-200">
                      {certDate || 'Completed'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 min-w-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileCheck
                      className={`w-4 h-4 shrink-0 ${isComic ? 'text-[#00f0ff]' : 'text-red-400'}`}
                    />
                    <div className="min-w-0">
                      <span className="block text-[10px] uppercase text-slate-500">
                        Credential ID
                      </span>
                      <span className="block truncate font-semibold text-slate-200 text-[11px]">
                        {credId || 'ID Logged'}
                      </span>
                    </div>
                  </div>
                  {credId && (
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition cursor-pointer shrink-0"
                      title="Copy Credential ID"
                      aria-label="Copy Credential ID"
                    >
                      {copiedId === credId ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              {certAbout && (
                <div className="space-y-1.5">
                  <p className="font-mono text-xs uppercase tracking-[0.16em] text-slate-400 flex items-center gap-1.5">
                    <Award className={`w-3.5 h-3.5 ${isComic ? 'text-[#ffe600]' : 'text-red-400'}`} />
                    About Credential
                  </p>
                  <p className="text-sm leading-7 text-slate-300">{certAbout}</p>
                </div>
              )}

              {certSkills && certSkills.length > 0 && (
                <div className="space-y-2">
                  <p className="font-mono text-xs uppercase tracking-[0.16em] text-slate-400">
                    Skills Covered
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {certSkills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-xs text-slate-200"
                      >
                        <CheckCircle2
                          className={`w-3 h-3 ${isComic ? 'text-[#00f0ff]' : 'text-red-400'}`}
                        />
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
              <div className="flex flex-wrap gap-3">
                {viewCertificateLink && (
                  <a
                    href={viewCertificateLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={
                      isComic
                        ? 'comic-btn-secondary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-bold text-white'
                        : 'classic-btn-secondary inline-flex items-center gap-2 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2 text-xs sm:text-sm font-semibold text-red-100 hover:bg-red-500/20 hover:text-white transition'
                    }
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Open Original</span>
                  </a>
                )}

                {verifyLink && (
                  <a
                    href={verifyLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={
                      isComic
                        ? 'comic-btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-extrabold text-white'
                        : 'classic-btn-primary inline-flex items-center gap-2 rounded-xl bg-[var(--portfolio-accent,#2DD4BF)] px-4 py-2 text-xs sm:text-sm font-bold text-[var(--portfolio-accent-fg,#07090C)] hover:opacity-95 transition'
                    }
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Verify Credential</span>
                  </a>
                )}
              </div>

              <span className="font-mono text-[11px] text-slate-500">ESC to close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )

  return typeof document !== 'undefined' ? createPortal(modalTree, document.body) : modalTree
}
