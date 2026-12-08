import { useEffect } from 'react'

/**
 * Attaches a capturing Escape key listener and locks document body scrolling while a modal is open.
 */
export function useModalEscapeAndLock(isOpen: boolean, onClose: () => void): void {
  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        onClose()
      }
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey, true)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKey, true)
    }
  }, [isOpen, onClose])
}
