import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { THEME_PALETTES, getStoredTheme } from '../../utils/portfolioTheme'

function readActiveAccentHex(): string {
  const current = getStoredTheme()
  const palette = THEME_PALETTES[current] || THEME_PALETTES.default
  return palette.accent || '#d8a878'
}

export default function Hero3DScene() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [webglReady, setWebglReady] = useState(true)
  const [isDragging, setIsDragging] = useState(false)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    const accentHex = readActiveAccentHex()
    const accentColor = new THREE.Color(accentHex)

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      setWebglReady(false)
      return
    }

    const width = Math.max(container.clientWidth, 1)
    const height = Math.max(container.clientHeight, 1)

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, height, false)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.display = 'block'
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100)
    camera.position.set(0, 0.15, 7.1)

    // Lighting rig: editorial warm key, cool slate rim, soft overhead fill
    const ambient = new THREE.AmbientLight('#f4f0e8', 0.48)
    scene.add(ambient)

    const keyLight = new THREE.DirectionalLight('#fff5e6', 2.2)
    keyLight.position.set(5, 4.5, 5.5)
    scene.add(keyLight)

    const accentRim = new THREE.PointLight(accentColor.clone(), 42, 20, 1.5)
    accentRim.position.set(-4.2, 2.2, 3.4)
    scene.add(accentRim)

    const backRim = new THREE.DirectionalLight('#cbd5e1', 1.25)
    backRim.position.set(-3.5, -4, -4.5)
    scene.add(backRim)

    const coreLight = new THREE.PointLight(accentColor.clone(), 12, 8, 2)
    coreLight.position.set(0, 0, 0.2)
    scene.add(coreLight)

    // Root sculptural assembly
    const assembly = new THREE.Group()
    scene.add(assembly)

    // 1. Primary sculptural obsidian torus knot (brushed ceramic/metal finish)
    const knotGeo = new THREE.TorusKnotGeometry(1.16, 0.29, 180, 32, 2, 3)
    const knotMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#141417'),
      metalness: 0.86,
      roughness: 0.24,
      clearcoat: 0.85,
      clearcoatRoughness: 0.18,
      reflectivity: 0.9,
      sheen: 0.35,
      sheenColor: accentColor.clone().lerp(new THREE.Color('#ffffff'), 0.35),
      sheenRoughness: 0.45,
    })
    const knotMesh = new THREE.Mesh(knotGeo, knotMat)
    assembly.add(knotMesh)

    // 2. Subtle architectural wireframe echo around the sculpture
    const wireGeo = new THREE.TorusKnotGeometry(1.165, 0.295, 96, 12, 2, 3)
    const wireMat = new THREE.MeshBasicMaterial({
      color: accentColor.clone(),
      wireframe: true,
      transparent: true,
      opacity: 0.085,
    })
    const wireMesh = new THREE.Mesh(wireGeo, wireMat)
    assembly.add(wireMesh)

    // 3. Faceted warm metallic inner core
    const coreGeo = new THREE.IcosahedronGeometry(0.46, 0)
    const coreMat = new THREE.MeshStandardMaterial({
      color: accentColor.clone(),
      metalness: 0.92,
      roughness: 0.22,
      emissive: accentColor.clone(),
      emissiveIntensity: 0.22,
    })
    const coreMesh = new THREE.Mesh(coreGeo, coreMat)
    assembly.add(coreMesh)

    // 4. Precision orbital meridian rings (astrolabe feel)
    const outerRingGeo = new THREE.TorusGeometry(2.12, 0.011, 16, 128)
    const ringMat = new THREE.MeshStandardMaterial({
      color: accentColor.clone().lerp(new THREE.Color('#f5efe6'), 0.22),
      metalness: 0.95,
      roughness: 0.18,
      transparent: true,
      opacity: 0.72,
    })
    const outerRing = new THREE.Mesh(outerRingGeo, ringMat)
    outerRing.rotation.x = Math.PI * 0.38
    outerRing.rotation.y = Math.PI * 0.12
    assembly.add(outerRing)

    const innerRingGeo = new THREE.TorusGeometry(1.86, 0.008, 12, 112)
    const innerRingMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#e5e1d8'),
      metalness: 0.85,
      roughness: 0.28,
      transparent: true,
      opacity: 0.32,
    })
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat)
    innerRing.rotation.x = -Math.PI * 0.28
    innerRing.rotation.z = Math.PI * 0.22
    assembly.add(innerRing)

    // Small orbital beacon bead along the outer ring
    const beadGeo = new THREE.SphereGeometry(0.048, 20, 20)
    const beadMat = new THREE.MeshStandardMaterial({
      color: accentColor.clone().lerp(new THREE.Color('#ffffff'), 0.45),
      emissive: accentColor.clone(),
      emissiveIntensity: 0.9,
      metalness: 0.4,
      roughness: 0.2,
    })
    const bead = new THREE.Mesh(beadGeo, beadMat)
    bead.position.set(2.12, 0, 0)
    outerRing.add(bead)

    // 5. Subtle floating dust motes in 3D space
    const particleCount = 110
    const positions = new Float32Array(particleCount * 3)
    for (let i = 0; i < particleCount; i++) {
      const r = 2.15 + Math.random() * 2.55
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      positions[i * 3 + 2] = r * Math.cos(phi) * 0.72
    }
    const particleGeo = new THREE.BufferGeometry()
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    const particleMat = new THREE.PointsMaterial({
      color: accentColor.clone().lerp(new THREE.Color('#ffffff'), 0.45),
      size: 0.026,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    })
    const particles = new THREE.Points(particleGeo, particleMat)
    scene.add(particles)

    // Interaction state (pointer parallax + drag orbit + scroll tilt)
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
    const drag = { active: false, lastX: 0, lastY: 0, velX: 0, velY: 0, rotX: 0, rotY: 0 }
    let scrollFactor = 0

    const handlePointerMoveWindow = (e: PointerEvent) => {
      pointer.tx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2
      pointer.ty = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2
    }

    const handlePointerDown = (e: PointerEvent) => {
      drag.active = true
      drag.lastX = e.clientX
      drag.lastY = e.clientY
      setIsDragging(true)
      container.setPointerCapture?.(e.pointerId)
    }

    const handlePointerMoveDrag = (e: PointerEvent) => {
      if (!drag.active) return
      const dx = e.clientX - drag.lastX
      const dy = e.clientY - drag.lastY
      drag.lastX = e.clientX
      drag.lastY = e.clientY
      drag.velY = dx * 0.0085
      drag.velX = dy * 0.0085
      drag.rotY += drag.velY
      drag.rotX += drag.velX
    }

    const handlePointerUp = () => {
      drag.active = false
      setIsDragging(false)
    }

    const handleScroll = () => {
      scrollFactor = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1.5)
    }

    // Live sync with terminal `theme <name>` command
    const handleThemeChange = (e: Event) => {
      const palette = (e as CustomEvent<{ palette?: { accent?: string } }>).detail?.palette
      const nextHex = palette?.accent || '#d8a878'
      const nextColor = new THREE.Color(nextHex)
      accentRim.color.copy(nextColor)
      coreLight.color.copy(nextColor)
      coreMat.color.copy(nextColor)
      coreMat.emissive.copy(nextColor)
      wireMat.color.copy(nextColor)
      ringMat.color.copy(nextColor.clone().lerp(new THREE.Color('#f5efe6'), 0.22))
      beadMat.color.copy(nextColor.clone().lerp(new THREE.Color('#ffffff'), 0.45))
      beadMat.emissive.copy(nextColor)
      knotMat.sheenColor.copy(nextColor.clone().lerp(new THREE.Color('#ffffff'), 0.35))
      particleMat.color.copy(nextColor.clone().lerp(new THREE.Color('#ffffff'), 0.45))
      if (reducedMotion) {
        renderer.render(scene, camera)
      }
    }

    window.addEventListener('pointermove', handlePointerMoveWindow, { passive: true })
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('portfolio-theme-change', handleThemeChange)
    container.addEventListener('pointerdown', handlePointerDown)
    container.addEventListener('pointermove', handlePointerMoveDrag)
    container.addEventListener('pointerup', handlePointerUp)
    container.addEventListener('pointercancel', handlePointerUp)
    container.addEventListener('pointerleave', handlePointerUp)

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(container.clientWidth, 1)
      const h = Math.max(container.clientHeight, 1)
      camera.aspect = w / h
      // Pull camera back gently on narrow/square viewports so the ring never clips
      camera.position.z = w < 380 ? 8.2 : w < 520 ? 7.6 : 7.0
      camera.updateProjectionMatrix()
      renderer.setSize(w, h, false)
      if (reducedMotion) {
        renderer.render(scene, camera)
      }
    })
    resizeObserver.observe(container)

    let frameId = 0
    const clock = new THREE.Clock()

    const renderFrame = () => {
      const elapsed = clock.getElapsedTime()

      pointer.x += (pointer.tx - pointer.x) * 0.055
      pointer.y += (pointer.ty - pointer.y) * 0.055

      if (!drag.active) {
        drag.velX *= 0.94
        drag.velY *= 0.94
        drag.rotX += drag.velX
        drag.rotY += drag.velY
      }

      const idleY = reducedMotion ? 0.35 : elapsed * 0.22
      const idleX = reducedMotion ? 0.2 : Math.sin(elapsed * 0.35) * 0.14

      assembly.rotation.y = idleY + drag.rotY + pointer.x * 0.28 + scrollFactor * 0.9
      assembly.rotation.x = idleX + drag.rotX + pointer.y * 0.2 + scrollFactor * 0.4
      assembly.position.y = reducedMotion ? 0 : Math.sin(elapsed * 0.85) * 0.1 - scrollFactor * 0.35

      coreMesh.rotation.y = -elapsed * 0.45
      coreMesh.rotation.x = elapsed * 0.3
      const corePulse = 1 + Math.sin(elapsed * 1.4) * 0.035
      coreMesh.scale.setScalar(reducedMotion ? 1 : corePulse)

      outerRing.rotation.z = elapsed * 0.16
      innerRing.rotation.y = -elapsed * 0.22
      particles.rotation.y = elapsed * 0.04 + pointer.x * 0.08
      particles.rotation.x = pointer.y * 0.06

      camera.position.x = pointer.x * 0.32
      camera.position.y = 0.12 - pointer.y * 0.24
      camera.lookAt(0, 0, 0)

      renderer.render(scene, camera)

      if (!reducedMotion) {
        frameId = requestAnimationFrame(renderFrame)
      }
    }

    renderFrame()

    return () => {
      cancelAnimationFrame(frameId)
      resizeObserver.disconnect()
      window.removeEventListener('pointermove', handlePointerMoveWindow)
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('portfolio-theme-change', handleThemeChange)
      container.removeEventListener('pointerdown', handlePointerDown)
      container.removeEventListener('pointermove', handlePointerMoveDrag)
      container.removeEventListener('pointerup', handlePointerUp)
      container.removeEventListener('pointercancel', handlePointerUp)
      container.removeEventListener('pointerleave', handlePointerUp)

      knotGeo.dispose()
      knotMat.dispose()
      wireGeo.dispose()
      wireMat.dispose()
      coreGeo.dispose()
      coreMat.dispose()
      outerRingGeo.dispose()
      ringMat.dispose()
      innerRingGeo.dispose()
      innerRingMat.dispose()
      beadGeo.dispose()
      beadMat.dispose()
      particleGeo.dispose()
      particleMat.dispose()
      renderer.dispose()

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  if (!webglReady) {
    return (
      <div className="hero-3d-fallback" aria-hidden="true">
        <div className="hero-3d-fallback-ring" />
        <div className="hero-3d-fallback-ring hero-3d-fallback-ring-inner" />
        <div className="hero-3d-fallback-core" />
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className={`hero-3d-canvas-wrap ${isDragging ? 'is-dragging' : ''}`}
      role="img"
      aria-label="Interactive 3D obsidian and brushed brass sculptural torus knot"
    />
  )
}
