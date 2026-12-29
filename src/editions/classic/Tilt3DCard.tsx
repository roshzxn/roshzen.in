import { useRef, type ReactNode, type MouseEvent } from 'react'

interface Tilt3DCardProps {
  children: ReactNode
  className?: string
  maxTilt?: number
  glare?: boolean
}

export default function Tilt3DCard({
  children,
  className = '',
  maxTilt = 5.5,
  glare = true,
}: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)

  const canTilt = () => {
    if (typeof window === 'undefined') return false
    if (window.matchMedia('(pointer: coarse)').matches) return false
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    return true
  }

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (!canTilt()) return
    const card = cardRef.current
    if (!card) return

    const rect = card.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    const px = x / rect.width
    const py = y / rect.height

    const rotateY = (px - 0.5) * maxTilt * 2
    const rotateX = (0.5 - py) * maxTilt * 2

    card.style.setProperty('--mouse-x', `${x}px`)
    card.style.setProperty('--mouse-y', `${y}px`)
    card.style.setProperty('--tilt-x', `${rotateX.toFixed(2)}deg`)
    card.style.setProperty('--tilt-y', `${rotateY.toFixed(2)}deg`)
    card.style.transform = `perspective(1050px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translate3d(0, -2px, 0)`
  }

  const handleMouseLeave = () => {
    const card = cardRef.current
    if (!card) return
    card.style.transform = 'perspective(1050px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)'
    card.style.setProperty('--tilt-x', '0deg')
    card.style.setProperty('--tilt-y', '0deg')
  }

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`tilt-3d-surface ${glare ? 'tilt-3d-glare' : ''} ${className}`}
    >
      {children}
    </div>
  )
}
