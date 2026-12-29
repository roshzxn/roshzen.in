import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'motion/react'

const PRELOADER_SEEN_KEY = 'roshzen_preloader_seen'

function shouldShowPreloader() {
  if (typeof window === 'undefined') return false
  try {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false
    if (sessionStorage.getItem(PRELOADER_SEEN_KEY) === '1') return false
  } catch {
    return false
  }
  return true
}

function markPreloaderSeen() {
  try {
    sessionStorage.setItem(PRELOADER_SEEN_KEY, '1')
  } catch {
    // ignore storage errors
  }
}

function Preloader() {
  const [loading, setLoading] = useState(shouldShowPreloader)
  const [count, setCount] = useState(0)

  const handleDismiss = () => {
    markPreloaderSeen()
    setLoading(false)
  }

  useEffect(() => {
    if (!loading) return
    markPreloaderSeen()
    const handleKey = (e) => {
      if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') {
        setLoading(false)
      }
    }
    window.addEventListener('keydown', handleKey)
    const timer = setTimeout(() => setLoading(false), 850)
    return () => {
      window.removeEventListener('keydown', handleKey)
      clearTimeout(timer)
    }
  }, [loading])

  useEffect(() => {
    if (!loading || count >= 100) return
    const easeOut = count < 50 ? 10 : count < 85 ? 14 : 18
    const timeout = setTimeout(() => setCount((c) => Math.min(c + 8, 100)), easeOut)
    return () => clearTimeout(timeout)
  }, [loading, count])

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            y: -16,
            transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
          }}
          className="fixed inset-0 z-[10000] flex flex-col items-center justify-center bg-[#08090c] px-6"
        >
          <div className="w-full max-w-xs">
            <div className="flex items-end justify-between">
              <span className="font-display text-3xl font-bold tracking-[-0.04em] text-white">
                RoshZen
                <span style={{ color: 'var(--portfolio-accent, #ff5c2b)' }}>.</span>
              </span>
              <span className="font-mono text-sm font-semibold tabular-nums text-[#8d94a5]">
                {String(count).padStart(3, '0')}
              </span>
            </div>

            <div className="mt-4 h-[2px] w-full overflow-hidden rounded-full bg-white/[0.08]">
              <motion.div
                className="h-full rounded-full"
                style={{
                  background: 'var(--portfolio-accent, #ff5c2b)',
                  width: `${count}%`,
                }}
                initial={{ width: '0%' }}
                animate={{ width: `${count}%` }}
                transition={{ ease: 'linear', duration: 0.08 }}
              />
            </div>

            <div className="mt-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-[#5f6675]">
              <span>Loading Deck</span>
              <button
                type="button"
                onClick={handleDismiss}
                className="cursor-pointer text-[#9aa0ae] transition-colors hover:text-white"
              >
                Skip →
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default Preloader
