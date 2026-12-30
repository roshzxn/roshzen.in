import { motion } from 'motion/react'
import { Check, Film, Globe2, Link2, Radio, Sparkles } from 'lucide-react'
import type { ServiceItem } from '../../types/portfolio'

interface ServiceVisualMockupProps {
  visualKey?: ServiceItem['visualKey']
  title: string
}

export default function ServiceVisualMockup({ visualKey, title }: ServiceVisualMockupProps) {
  const key = visualKey || 'portfolio'

  if (key === 'portfolio') {
    return (
      <div className="relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#090b10] p-5">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#9aa0ae]">
          <span className="inline-flex items-center gap-1.5">
            <Globe2 size={12} style={{ color: 'var(--portfolio-accent, #e50914)' }} />
            Portfolio Shell
          </span>
          <span>Responsive</span>
        </div>

        <div className="my-4 space-y-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
          <div className="flex items-center justify-between">
            <span
              className="h-2.5 w-14 rounded-full"
              style={{ background: 'var(--portfolio-accent, #e50914)' }}
            />
            <div className="flex gap-1.5">
              <span className="h-1.5 w-5 rounded-full bg-white/20" />
              <span className="h-1.5 w-5 rounded-full bg-white/20" />
              <span className="h-1.5 w-5 rounded-full bg-white/20" />
            </div>
          </div>
          <motion.div
            initial={{ scaleX: 0.4, opacity: 0.4 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'left' }}
            className="h-5 w-4/5 rounded-md bg-white/[0.14]"
          />
          <div className="grid grid-cols-2 gap-2">
            <motion.div
              initial={{ y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.35, delay: 0.08 }}
              className="h-12 rounded-lg border border-white/[0.09] bg-white/[0.04]"
            />
            <motion.div
              initial={{ y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.35, delay: 0.14 }}
              className="h-12 rounded-lg border"
              style={{
                borderColor: 'rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.45)',
                background: 'rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.14)',
              }}
            />
          </div>
        </div>

        <div className="font-mono text-[10px] text-[#8d94a5]">Hero · Projects · Contact · SEO</div>
      </div>
    )
  }

  if (key === 'websites') {
    return (
      <div className="relative flex min-h-[190px] flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#090b10] p-4 sm:min-h-[210px] sm:p-5">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#9aa0ae]">
          <span>Multi-Section Web</span>
          <span className="text-emerald-400">Mobile First</span>
        </div>

        <div className="my-4 grid grid-cols-3 gap-2">
          {['Catalog', 'Showcase', 'Checkout'].map((label, idx) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: idx * 0.06 }}
              className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] p-3"
            >
              <div
                className="mb-3 h-8 rounded-lg"
                style={{
                  background:
                    idx === 1
                      ? 'rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.25)'
                      : 'rgba(255,255,255,0.06)',
                }}
              />
              <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-[#d6dae4]">
                {label}
              </span>
            </motion.div>
          ))}
        </div>

        <div className="flex items-center justify-between font-mono text-[10px] text-[#8d94a5]">
          <span>Storefront &amp; Business Layouts</span>
          <span className="text-white">Vite Build</span>
        </div>
      </div>
    )
  }

  if (key === 'links') {
    return (
      <div className="relative flex min-h-[210px] flex-col items-center justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#090b10] p-5">
        <div className="flex w-full items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#9aa0ae]">
          <span className="inline-flex items-center gap-1.5">
            <Link2 size={12} style={{ color: 'var(--portfolio-accent, #e50914)' }} />
            Bio Hub
          </span>
          <span>9:16 Ready</span>
        </div>

        <div className="my-3 w-full max-w-[200px] space-y-2 rounded-2xl border border-white/[0.12] bg-[#0f121a] p-3.5">
          <div className="mx-auto mb-2.5 flex items-center gap-2">
            <span
              className="h-6 w-6 rounded-full"
              style={{ background: 'var(--portfolio-accent, #e50914)' }}
            />
            <span className="h-2 w-20 rounded-full bg-white/25" />
          </div>
          {['Latest Project', 'YouTube Channel', 'Book a Build'].map((pill, idx) => (
            <motion.div
              key={pill}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.28, delay: idx * 0.07 }}
              className="flex items-center justify-between rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 text-[10px] font-medium text-[#e8eaef]"
              style={
                idx === 2
                  ? {
                      borderColor: 'rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.5)',
                      background: 'rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.18)',
                    }
                  : undefined
              }
            >
              <span>{pill}</span>
              <span className="text-[9px] opacity-70">↗</span>
            </motion.div>
          ))}
        </div>

        <div className="font-mono text-[10px] text-[#8d94a5]">Fast Social Traffic Landing</div>
      </div>
    )
  }

  if (key === 'landing') {
    return (
      <div className="relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#090b10] p-5 font-mono">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-[#9aa0ae]">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles size={12} style={{ color: 'var(--portfolio-accent, #e50914)' }} />
            Component Tree
          </span>
          <span>TSX + Motion</span>
        </div>

        <div className="my-4 space-y-2 text-[11px]">
          {[
            { tag: '<Hero />', note: 'Typographic lockup' },
            { tag: '<FeatureDeck />', note: 'Stateful UI filters' },
            { tag: '<CallToAction />', note: 'Conversion flow' },
          ].map((row, idx) => (
            <motion.div
              key={row.tag}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.08 }}
              className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2"
            >
              <span style={{ color: 'var(--portfolio-accent, #e50914)' }}>{row.tag}</span>
              <span className="text-[10px] text-[#a6acb9]">{row.note}</span>
            </motion.div>
          ))}
        </div>

        <div className="text-[10px] text-[#8d94a5]">Modular · Theme-Synced · Accessible</div>
      </div>
    )
  }

  if (key === 'student') {
    return (
      <div className="relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#090b10] p-5">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#9aa0ae]">
          <span>Academic Demo Site</span>
          <span className="text-emerald-400">Ready to Present</span>
        </div>

        <div className="my-4 grid grid-cols-2 gap-2.5">
          {['Overview', 'Architecture', 'Live Demo', 'GitHub Repo'].map((item, idx) => (
            <motion.div
              key={item}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.28, delay: idx * 0.06 }}
              className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-3 text-xs text-[#e8eaef]"
            >
              <span>{item}</span>
              <Check size={12} style={{ color: 'var(--portfolio-accent, #e50914)' }} />
            </motion.div>
          ))}
        </div>

        <div className="font-mono text-[10px] text-[#8d94a5]">
          Clean Project Docs &amp; Walkthrough
        </div>
      </div>
    )
  }

  if (key === 'app-ui') {
    return (
      <div className="relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#090b10] p-5">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#9aa0ae]">
          <span>App Screen Flow</span>
          <span>Dark Surface UI</span>
        </div>

        <div className="my-3 flex items-center justify-center gap-3.5">
          {[0, 1].map((screen) => (
            <motion.div
              key={screen}
              initial={{ opacity: 0, y: screen === 0 ? 10 : -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.36, delay: screen * 0.1 }}
              className="flex h-[112px] w-[86px] flex-col justify-between rounded-2xl border border-white/[0.12] bg-[#0f121a] p-2.5"
            >
              <div className="h-2 w-10 rounded-full bg-white/25" />
              <div className="space-y-1.5">
                <div
                  className="h-7 rounded-lg"
                  style={{
                    background:
                      screen === 0
                        ? 'rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.25)'
                        : 'rgba(255,255,255,0.06)',
                  }}
                />
                <div className="h-3 rounded bg-white/10" />
                <div className="h-3 w-3/4 rounded bg-white/10" />
              </div>
              <div className="mx-auto flex gap-1.5">
                <span
                  className="h-1.5 w-4 rounded-full"
                  style={{
                    background:
                      screen === 0 ? 'var(--portfolio-accent, #e50914)' : 'rgba(255,255,255,0.2)',
                  }}
                />
                <span
                  className="h-1.5 w-4 rounded-full"
                  style={{
                    background:
                      screen === 1 ? 'var(--portfolio-accent, #e50914)' : 'rgba(255,255,255,0.2)',
                  }}
                />
              </div>
            </motion.div>
          ))}
        </div>

        <div className="font-mono text-[10px] text-[#8d94a5]">
          Screen Systems · Interactive Concepts
        </div>
      </div>
    )
  }

  if (key === 'video') {
    return (
      <div className="relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#090b10] p-5">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#9aa0ae]">
          <span className="inline-flex items-center gap-1.5">
            <Film size={12} style={{ color: 'var(--portfolio-accent, #e50914)' }} />
            Edit Suite Cut
          </span>
          <span>9:16 &amp; 16:9</span>
        </div>

        <div className="my-4 space-y-2">
          <div className="flex gap-1.5">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.38 }}
              style={{
                transformOrigin: 'left',
                borderColor: 'rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.5)',
                background: 'rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.2)',
              }}
              className="flex h-7 w-[34%] items-center rounded-md border px-2 font-mono text-[9px] text-white"
            >
              HOOK
            </motion.div>
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.38, delay: 0.08 }}
              style={{ transformOrigin: 'left' }}
              className="flex h-7 flex-1 items-center rounded-md border border-white/[0.1] bg-white/[0.06] px-2 font-mono text-[9px] text-[#d6dae4]"
            >
              STORY CUT + GRADE
            </motion.div>
          </div>

          <div className="flex h-6 items-center gap-[3px] rounded-md border border-emerald-500/20 bg-emerald-500/[0.06] px-2">
            {[30, 62, 48, 86, 54, 40, 78, 92, 60, 44, 72, 58, 84, 52, 66, 46, 74, 38].map(
              (h, idx) => (
                <span
                  key={idx}
                  className="flex-1 rounded-full bg-emerald-400/70"
                  style={{ height: `${h}%` }}
                />
              )
            )}
          </div>
        </div>

        <div className="font-mono text-[10px] text-[#8d94a5]">
          Paced Cuts · Captions · Color Grade
        </div>
      </div>
    )
  }

  // Broadcast / Thumbnails
  return (
    <div className="relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#090b10] p-5">
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#9aa0ae]">
        <span className="inline-flex items-center gap-1.5">
          <Radio size={12} style={{ color: 'var(--portfolio-accent, #e50914)' }} />
          Live &amp; Visual Pack
        </span>
        <span style={{ color: 'var(--portfolio-accent, #e50914)' }}>ON AIR</span>
      </div>

      <div className="my-4 grid grid-cols-[1.2fr_0.8fr] gap-2.5">
        <div
          className="flex flex-col justify-between rounded-xl border p-3"
          style={{
            borderColor: 'rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.45)',
            background:
              'linear-gradient(135deg, rgba(var(--portfolio-accent-rgb, 229, 9, 20), 0.16), rgba(255,255,255,0.02))',
          }}
        >
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/80">
            Thumbnail
          </span>
          <span className="font-display text-base font-bold leading-tight text-white">
            High-Contrast Packaging
          </span>
        </div>

        <div className="flex flex-col justify-between gap-1.5">
          {['CAM SCENE', 'SCREEN PIP', 'AUDIO SYNC'].map((slot) => (
            <div
              key={slot}
              className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-2 text-center font-mono text-[9px] text-[#cfd3dd]"
            >
              {slot}
            </div>
          ))}
        </div>
      </div>

      <div className="font-mono text-[10px] text-[#8d94a5]">
        {title || 'Lightroom · Photoshop · OBS Studio'}
      </div>
    </div>
  )
}
