import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Terminal as TerminalIcon, X } from 'lucide-react'
import { OPEN_TERMINAL_EVENT } from '../../utils/portfolioEvents'

const Terminal = lazy(() => import('../../components/terminal/Terminal'))

interface ClassicTerminalDrawerProps {
  isOpen: boolean
  onOpen: () => void
  onClose: () => void
}

function ClassicTerminalDrawer({ isOpen, onOpen, onClose }: ClassicTerminalDrawerProps) {
  const [hasMountedOnce, setHasMountedOnce] = useState(isOpen)
  const drawerRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const onOpenRef = useRef(onOpen)
  const wasOpenRef = useRef(isOpen)
  onOpenRef.current = onOpen

  useEffect(() => {
    if (isOpen && !hasMountedOnce) {
      setHasMountedOnce(true)
    }

    if (isOpen && !wasOpenRef.current) {
      const activeEl = document.activeElement as HTMLElement | null
      if (activeEl && !drawerRef.current?.contains(activeEl)) {
        previousFocusRef.current = activeEl
        activeEl.blur()
      }
    } else if (!isOpen && wasOpenRef.current) {
      if (drawerRef.current) {
        const activeEl = document.activeElement as HTMLElement | null
        if (activeEl && drawerRef.current.contains(activeEl)) {
          activeEl.blur()
        }
      }
      const prevEl = previousFocusRef.current
      if (prevEl && document.contains(prevEl)) {
        prevEl.focus()
      }
      previousFocusRef.current = null
    }

    wasOpenRef.current = isOpen
  }, [isOpen, hasMountedOnce])

  // Global 't' hotkey and custom OPEN_TERMINAL_EVENT
  useEffect(() => {
    const handleOpenEvent = () => onOpenRef.current()

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isOpen) return
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key.toLowerCase() !== 't') return
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return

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
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-[90] bg-[#07090C]/80 backdrop-blur-sm transition-opacity"
          aria-hidden="true"
        />
      )}

      {hasMountedOnce && (
        <div
          ref={drawerRef}
          className={`fixed inset-x-0 bottom-0 z-[95] px-2 pb-2 sm:px-6 sm:pb-5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isOpen
              ? 'translate-y-0 opacity-100 pointer-events-auto'
              : 'translate-y-[108%] opacity-0 pointer-events-none'
          }`}
          role="dialog"
          aria-modal={isOpen}
          aria-hidden={!isOpen}
          aria-label="Interactive Developer Terminal"
          data-open={isOpen ? 'true' : 'false'}
        >
          <div className="mx-auto flex h-[78dvh] sm:h-[84vh] max-h-[760px] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[rgba(var(--portfolio-accent-rgb,45,212,191),0.35)] bg-[#07090C] shadow-[0_-20px_70px_rgba(0,0,0,0.85)]">
            <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#10141A] px-4 py-2.5">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#E8EDF2]">
                <TerminalIcon size={14} className="text-[var(--portfolio-accent,#2DD4BF)]" />
                <span>ROSHZEN CLI</span>
                <span className="hidden sm:inline font-normal text-[#9AA6B2]">
                  // Interactive Terminal • VFS • Games • AI Co-Pilot • sudo rosh
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden md:inline font-mono text-[11px] text-[#9AA6B2]">
                  ESC to close
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#07090C] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#E8EDF2] transition hover:border-[var(--portfolio-accent,#2DD4BF)] hover:text-[var(--portfolio-accent,#2DD4BF)] cursor-pointer"
                  aria-label="Close terminal drawer"
                >
                  <X size={13} />
                  <span>Close</span>
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-0 p-2 sm:p-3">
              <Suspense
                fallback={
                  <div className="flex h-full items-center justify-center font-mono text-xs text-[var(--portfolio-accent,#2DD4BF)]">
                    Loading RoshZen Terminal...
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

export default ClassicTerminalDrawer
