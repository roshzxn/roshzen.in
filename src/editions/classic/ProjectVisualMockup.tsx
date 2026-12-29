import { motion } from 'motion/react'
import { Check, Lock, Mic, Shield, Sparkles, Terminal } from 'lucide-react'

interface ProjectVisualMockupProps {
  id?: string | number
  title: string
}

export default function ProjectVisualMockup({ id = '', title }: ProjectVisualMockupProps) {
  const key = `${id} ${title}`.toLowerCase()

  if (key.includes('zenith')) {
    return (
      <div className="relative flex h-full min-h-[190px] flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#090b10] p-5">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#7e8494]">
          <span>Zenith Space · Sync</span>
          <span className="inline-flex items-center gap-1.5 text-emerald-400">
            <Mic size={11} /> Voice AI Ready
          </span>
        </div>

        <div className="my-4 flex h-24 items-end gap-2">
          {[32, 54, 42, 74, 58, 92, 68, 86, 48, 72].map((h, i) => (
            <motion.div
              key={i}
              initial={{ scaleY: 0.2 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.5, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}
              style={{
                height: `${h}%`,
                transformOrigin: 'bottom',
                background:
                  i === 5 || i === 7
                    ? 'var(--portfolio-accent, #e50914)'
                    : 'rgba(255,255,255,0.16)',
              }}
              className="flex-1 rounded-t-md"
            />
          ))}
        </div>

        <div className="flex items-center justify-between font-mono text-[10px] text-[#9aa0ae]">
          <span>Personal + Family Dual Ledger</span>
          <span className="text-white">Receipt Scan</span>
        </div>
      </div>
    )
  }

  if (key.includes('love')) {
    return (
      <div className="relative flex h-full min-h-[190px] flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#090b10] p-5">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#7e8494]">
          <span>Vault Timeline</span>
          <span className="inline-flex items-center gap-1 text-white/80">
            <Lock size={11} style={{ color: 'var(--portfolio-accent, #e50914)' }} /> Encrypted
          </span>
        </div>

        <div className="my-4 space-y-2.5">
          {[
            { date: 'DEC 2025', title: 'Private Memory Capsule' },
            { date: 'FEB 2026', title: 'Chronological Notes Sync' },
            { date: 'NOW', title: 'Realtime Supabase Auth' },
          ].map((item, idx) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-2"
            >
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{
                  background: idx === 2 ? 'var(--portfolio-accent, #e50914)' : 'rgba(255,255,255,0.28)',
                }}
              />
              <span className="flex-1 truncate text-xs font-medium text-[#e8eaef]">
                {item.title}
              </span>
              <span className="font-mono text-[10px] text-[#6d7484]">{item.date}</span>
            </motion.div>
          ))}
        </div>
      </div>
    )
  }

  if (key.includes('study')) {
    return (
      <div className="relative flex h-full min-h-[190px] flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#090b10] p-5">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#7e8494]">
          <span>Offline Study Packs</span>
          <span className="inline-flex items-center gap-1" style={{ color: 'var(--portfolio-accent, #e50914)' }}>
            <Sparkles size={11} /> Gemini Tutor
          </span>
        </div>

        <div className="my-4 grid grid-cols-2 gap-2.5">
          {['DBMS Notes', 'OS Slides', 'CN Lab Pack', 'QR Peer Share'].map((pack, idx) => (
            <motion.div
              key={pack}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-3 text-xs text-[#e8eaef]"
            >
              <span className="truncate">{pack}</span>
              <Check size={12} className="shrink-0 text-emerald-400" />
            </motion.div>
          ))}
        </div>

        <div className="font-mono text-[10px] text-[#7e8494]">SQLite Outbox → Cloud Sync</div>
      </div>
    )
  }

  if (key.includes('agm')) {
    return (
      <div className="relative flex h-full min-h-[190px] flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#090b10] p-5 font-mono">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-[#7e8494]">
          <span>Shadow Home Isolation</span>
          <Shield size={12} style={{ color: 'var(--portfolio-accent, #e50914)' }} />
        </div>

        <div className="my-4 grid grid-cols-3 gap-2.5">
          {[
            { id: 'slot_01', role: 'PRIMARY', active: true },
            { id: 'slot_02', role: 'ISOLATED', active: true },
            { id: 'slot_03', role: 'STANDBY', active: false },
          ].map((slot) => (
            <div
              key={slot.id}
              className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-3 text-center"
            >
              <span
                className="mx-auto mb-2 block h-2 w-2 rounded-full"
                style={{
                  background: slot.active ? 'var(--portfolio-accent, #e50914)' : '#3d4350',
                }}
              />
              <span className="block text-[11px] font-semibold text-white">{slot.id}</span>
              <span className="mt-1 block text-[9px] text-[#6d7484]">{slot.role}</span>
            </div>
          ))}
        </div>

        <div className="text-[10px] text-emerald-400">$ agm doctor → All sandboxes healthy</div>
      </div>
    )
  }

  return (
    <div className="relative flex h-full min-h-[190px] flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#090b10] p-5 font-mono text-[11px]">
      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-[#7e8494]">
        <span className="inline-flex items-center gap-1.5">
          <Terminal size={12} style={{ color: 'var(--portfolio-accent, #e50914)' }} />
          Interactive Shell
        </span>
        <span>15 Themes</span>
      </div>

      <div className="my-4 space-y-1.5 text-[#c6cbd6]">
        <div>
          <span style={{ color: 'var(--portfolio-accent, #e50914)' }}>~</span> $ projects --live
        </div>
        <div className="text-[#7e8494]">→ Rendered dynamic Supabase CMS cards</div>
        <div>
          <span style={{ color: 'var(--portfolio-accent, #e50914)' }}>~</span> $ switch
        </div>
        <div className="text-emerald-400">✓ Dual-edition engine ready</div>
      </div>

      <div className="text-[10px] text-[#6d7484]">Animated Cards · CMS · 80+ Commands</div>
    </div>
  )
}
