import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Terminal as TerminalIcon, X } from 'lucide-react'
import { OPEN_TERMINAL_EVENT } from '../../utils/portfolioEvents'

const Terminal = lazy(() => import('../../components/terminal/Terminal'))

interface HoloTerminalDrawerProps {
  isOpen: boolean
  onOpen: () => void
  onClose: () => void
}

function HoloTerminalDrawer({ isOpen, onOpen, onClose }: HoloTerminalDrawerProps) {
  const [hasMountedOnce, setHasMountedOnce] = useState(isOpen)
  const drawerRef = useRef<HTMLDivElement>(null)
  const onOpenRef = useRef(onOpen)
  onOpenRef.current = onOpen

  useEffect(() => {
    if (isOpen && !hasMountedOnce) {
      setHasMountedOnce(true)
    }
    if (isOpen) {
      const activeEl = document.activeElement as HTMLElement | null
      if (activeEl && !drawerRef.current?.contains(activeEl)) {
        activeEl.blur()
      }
    } else if (drawerRef.current) {
      const activeEl = document.activeElement as HTMLElement | null
      if (activeEl && drawerRef.current.contains(activeEl)) {
        activeEl.blur()
      }
    }
  }, [isOpen, hasMountedOnce])

  // Global 't' hotkey to open drawer + OPEN_TERMINAL_EVENT listener
  useEffect(() => {
    const handleOpenEvent = () => onOpenRef.current()

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isOpen) return
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key.toLowerCase() !== 't') return

      const activeEl = document.activeElement as HTMLElement | null
      const tag = activeEl?.tagName?.toUpperCase()
      const isTypingField =
        Boolean(activeEl) &&
        (tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          Boolean(activeEl?.isContentEditable))

      if (!isTypingField) {
        e.preventDefault()
        onOpenRef.current()
      }
    }

    window.addEventListener(OPEN_TERMINAL_EVENT, handleOpenEvent)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener(OPEN_TERMINAL_EVENT, handleOpenEvent)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  // Lock page scroll while drawer is open
  useEffect(() => {
    if (!isOpen) return undefined
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [isOpen])

  return (
    <>
      {/* Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-sm"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Persistent Slide-Up Drawer Container */}
      {hasMountedOnce && (
        <div
          ref={drawerRef}
          className={`fixed inset-x-0 bottom-0 z-[95] px-2 sm:px-6 pb-2 sm:pb-5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isOpen
              ? 'translate-y-0 opacity-100 pointer-events-auto'
              : 'translate-y-[108%] opacity-0 pointer-events-none'
          }`}
          role="dialog"
          aria-modal={isOpen}
          aria-hidden={!isOpen}
          aria-label="Holo-Terminal Drawer"
          data-open={isOpen ? 'true' : 'false'}
        >
          <div className="mx-auto flex h-[78dvh] sm:h-[84vh] max-h-[760px] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border-2 border-[#00f0ff]/75 bg-[#07060d]/95 shadow-[8px_8px_0px_var(--portfolio-accent,#ff1e56),0_-20px_80px_rgba(0,0,0,0.8)]">
            {/* Spider-Verse Drawer Top Strip */}
            <div className="flex items-center justify-between gap-3 border-b border-white/15 bg-[#120d1d] px-4 py-2">
              <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[#00f0ff]">
                <TerminalIcon size={14} className="text-[#ffe600]" />
                <span>ROSHZEN HOLO-TERMINAL</span>
                <span className="hidden sm:inline text-slate-400 font-normal">
                  // Interactive CLI • Games • AI Co-Pilot • sudo rosh
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden md:inline font-mono text-[10px] text-slate-400">
                  ESC to hide
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-1 rounded-md border border-white/20 bg-white/5 px-2.5 py-1 font-mono text-[11px] font-bold text-slate-200 hover:border-[#ffe600] hover:text-[#ffe600] transition cursor-pointer"
                  aria-label="Close terminal drawer"
                >
                  <X size={13} />
                  <span>Close</span>
                </button>
              </div>
            </div>

            {/* Embedded Terminal */}
            <div className="flex-1 min-h-0 p-2 sm:p-3">
              <Suspense
                fallback={
                  <div className="flex h-full items-center justify-center font-mono text-xs text-[#00f0ff]">
                    Booting Holo-Terminal Matrix...
                  </div>
                }
              >
                <Terminal drawerMode={true} isOpen={isOpen} onRequestClose={onClose} />
              </Suspense>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default HoloTerminalDrawer
