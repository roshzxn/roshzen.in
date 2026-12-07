import { useEffect, useRef, useState } from 'react'

const interactiveSelector =
  'a, button, input, textarea, select, .glass-panel, .project-card, .skill-card, .service-card, .journey-card'

const COMIC_WORDS = ['THWIP!', 'ZAP!', 'SNAP!', 'GLITCH!', 'POW!']

interface Ripple {
  id: string
  x: number
  y: number
  word: string
}

function CustomCursor() {
  const dotRef = useRef<HTMLSpanElement>(null)
  const ringRef = useRef<HTMLSpanElement>(null)
  const frameRef = useRef<number | null>(null)
  const mouse = useRef({ x: 0, y: 0 })
  const ring = useRef({ x: 0, y: 0 })
  const activeRef = useRef(false)
  const [enabled, setEnabled] = useState(false)
  const [active, setActive] = useState(false)
  const [ripples, setRipples] = useState<Ripple[]>([])

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    const syncEnabled = () => setEnabled(finePointer.matches && !reducedMotion.matches)
    syncEnabled()

    finePointer.addEventListener('change', syncEnabled)
    reducedMotion.addEventListener('change', syncEnabled)

    return () => {
      finePointer.removeEventListener('change', syncEnabled)
      reducedMotion.removeEventListener('change', syncEnabled)
    }
  }, [])

  useEffect(() => {
    if (!enabled) return undefined
    document.body.classList.add('custom-cursor-enabled')

    const move = (event: PointerEvent) => {
      mouse.current = { x: event.clientX, y: event.clientY }
      const target = event.target as HTMLElement | null
      const isActive = Boolean(target?.closest?.(interactiveSelector))
      if (isActive !== activeRef.current) {
        activeRef.current = isActive
        setActive(isActive)
      }
    }

    const click = (event: PointerEvent) => {
      const id = `${event.clientX}-${event.clientY}-${Date.now()}`
      const word = COMIC_WORDS[Math.floor(Math.random() * COMIC_WORDS.length)]
      setRipples((items) => [...items, { id, x: event.clientX, y: event.clientY, word }])
      window.setTimeout(() => {
        setRipples((items) => items.filter((item) => item.id !== id))
      }, 650)
    }

    const animate = () => {
      ring.current.x += (mouse.current.x - ring.current.x) * 0.18
      ring.current.y += (mouse.current.y - ring.current.y) * 0.18

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouse.current.x}px, ${mouse.current.y}px, 0)`
      }

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.current.x}px, ${ring.current.y}px, 0)`
      }

      frameRef.current = window.requestAnimationFrame(animate)
    }

    window.addEventListener('pointermove', move)
    window.addEventListener('pointerdown', click)
    frameRef.current = window.requestAnimationFrame(animate)

    return () => {
      document.body.classList.remove('custom-cursor-enabled')
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', click)
      if (frameRef.current) window.cancelAnimationFrame(frameRef.current)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div className="custom-cursor" aria-hidden="true">
      <span ref={dotRef} className={`cursor-dot ${active ? 'is-active' : ''}`} />
      <span ref={ringRef} className={`cursor-ring ${active ? 'is-active' : ''}`} />
      {ripples.map((ripple) => (
        <span key={ripple.id}>
          <span
            className="cursor-ripple"
            style={{ left: ripple.x, top: ripple.y }}
          />
          <span
            className="cursor-burst"
            style={{ left: ripple.x, top: ripple.y }}
          >
            {ripple.word}
          </span>
        </span>
      ))}
    </div>
  )
}

export default CustomCursor
