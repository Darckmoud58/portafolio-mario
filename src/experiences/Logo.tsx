import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { Back } from './Back'

type Particle = {
  x: number
  y: number
  tx: number
  ty: number
  ox: number
  oy: number
  r: number
  delay: number
}

function sampleLogo(
  w: number,
  h: number,
  text: string,
): { particles: Particle[]; cx: number; cy: number } {
  const off = document.createElement('canvas')
  off.width = w
  off.height = h
  const ctx = off.getContext('2d')!
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#fff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const size = Math.min(w, h) * 0.28
  ctx.font = `700 ${size}px "Syne", "Arial Black", sans-serif`
  ctx.fillText(text, w / 2, h / 2 - size * 0.08)
  ctx.font = `500 ${size * 0.18}px "Syne", sans-serif`
  ctx.globalAlpha = 0.85
  ctx.fillText('MARIO GLEZ', w / 2, h / 2 + size * 0.42)
  ctx.globalAlpha = 1

  const { data } = ctx.getImageData(0, 0, w, h)
  const particles: Particle[] = []
  const step = Math.max(3, Math.floor(Math.min(w, h) / 180))
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      if (data[(y * w + x) * 4]! > 40) {
        const ang = Math.random() * Math.PI * 2
        const dist = 180 + Math.random() * Math.max(w, h) * 0.55
        particles.push({
          tx: x,
          ty: y,
          x: w / 2 + Math.cos(ang) * dist,
          y: h / 2 + Math.sin(ang) * dist,
          ox: 0,
          oy: 0,
          r: 0.7 + Math.random() * 1.4,
          delay: Math.random(),
        })
      }
    }
  }
  return { particles, cx: w / 2, cy: h / 2 }
}

export function Logo() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const progress = useRef({ t: 0, flash: 0, sweep: -0.2 })
  const playId = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(window.innerWidth * dpr)
      canvas.height = Math.floor(window.innerHeight * dpr)
      canvas.style.width = `${window.innerWidth}px`
      canvas.style.height = `${window.innerHeight}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    let particles: Particle[] = []
    let raf = 0
    let tl: gsap.core.Timeline | null = null

    const boot = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      const sampled = sampleLogo(w, h, 'MG')
      particles = sampled.particles
      progress.current = { t: 0, flash: 0, sweep: -0.2 }

      tl?.kill()
      tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } })
      tl.to(progress.current, { t: 1, duration: 3.2, ease: 'power3.inOut' }, 0.15)
        .to(progress.current, { sweep: 1.35, duration: 1.1, ease: 'power2.inOut' }, 2.4)
        .to(progress.current, { flash: 1, duration: 0.25, ease: 'power1.out' }, 2.85)
        .to(progress.current, { flash: 0, duration: 0.9, ease: 'sine.out' }, 3.1)
    }

    const draw = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      const { t, flash, sweep } = progress.current

      ctx.fillStyle = '#050608'
      ctx.fillRect(0, 0, w, h)

      // soft vignette atmosphere
      const g = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, Math.max(w, h) * 0.7)
      g.addColorStop(0, 'rgba(40, 18, 28, 0.35)')
      g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)

      for (const p of particles) {
        const local = Math.min(1, Math.max(0, (t - p.delay * 0.35) / 0.65))
        const e = 1 - Math.pow(1 - local, 3)
        const x = p.x + (p.tx - p.x) * e
        const y = p.y + (p.ty - p.y) * e
        const breathe = Math.sin(performance.now() * 0.002 + p.delay * 8) * 0.4 * e
        ctx.beginPath()
        ctx.fillStyle = `rgba(255, ${140 + e * 80 | 0}, ${170 + e * 50 | 0}, ${0.25 + e * 0.75})`
        ctx.arc(x, y + breathe, p.r * (0.4 + e * 0.9), 0, Math.PI * 2)
        ctx.fill()
      }

      // light sweep
      if (sweep > -0.1 && sweep < 1.3) {
        const sx = sweep * w
        const band = ctx.createLinearGradient(sx - 80, 0, sx + 80, 0)
        band.addColorStop(0, 'rgba(255,220,230,0)')
        band.addColorStop(0.5, 'rgba(255,210,225,0.22)')
        band.addColorStop(1, 'rgba(255,220,230,0)')
        ctx.fillStyle = band
        ctx.fillRect(0, 0, w, h)
      }

      if (flash > 0.01) {
        ctx.fillStyle = `rgba(255,236,242,${flash * 0.28})`
        ctx.fillRect(0, 0, w, h)
      }

      raf = requestAnimationFrame(draw)
    }

    boot()
    raf = requestAnimationFrame(draw)

    const onResize = () => {
      resize()
      boot()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'r' || e.key === 'R') {
        playId.current += 1
        boot()
      }
    }
    const onClick = () => {
      playId.current += 1
      boot()
    }

    window.addEventListener('resize', onResize)
    window.addEventListener('keydown', onKey)
    canvas.addEventListener('click', onClick)

    return () => {
      cancelAnimationFrame(raf)
      tl?.kill()
      window.removeEventListener('resize', onResize)
      window.removeEventListener('keydown', onKey)
      canvas.removeEventListener('click', onClick)
    }
  }, [])

  return (
    <div className="piece piece-ink" style={{ background: '#050608' }}>
      <canvas ref={canvasRef} className="piece-canvas" style={{ width: '100%', height: '100%' }} />
      <div className="piece-ui">
        <Back />
        <div>
          <p className="eyebrow">Logo reveal · cine</p>
          <h1 className="exp-title">Revelación</h1>
          <p className="exp-hint">
            Partículas → silueta → barrido de luz. Clic o R para repetir. Sustituible por tu SVG/PNG.
          </p>
        </div>
      </div>
    </div>
  )
}
