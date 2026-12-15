import { useEffect, useRef } from 'react'
import { Back } from './Back'
import { paintGlyphs, type Dot } from './glyphs'

type V = { x: number; y: number; z: number }

function nrm(x: number, y: number, z: number): V {
  const l = Math.hypot(x, y, z) || 1
  return { x: x / l, y: y / l, z: z / l }
}

function addTri(dots: Dot[], a: V, b: V, c: V, order: number, kind: number) {
  const n = nrm(
    (b.y - a.y) * (c.z - a.z) - (b.z - a.z) * (c.y - a.y),
    (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z),
    (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x),
  )
  const N = 7
  for (let i = 0; i <= N; i++) {
    for (let j = 0; j <= N - i; j++) {
      const u = i / N
      const v = j / N
      const w = 1 - u - v
      dots.push({
        x: a.x * w + b.x * u + c.x * v,
        y: a.y * w + b.y * u + c.y * v,
        z: a.z * w + b.z * u + c.z * v,
        nx: n.x,
        ny: n.y,
        nz: n.z,
        order,
        kind,
      })
    }
  }
}

function buildRing(): Dot[] {
  const dots: Dot[] = []
  const R = 0.86
  const tube = 0.13
  for (let ia = 0; ia < 96; ia++) {
    const a = (ia / 96) * Math.PI * 2
    for (let ib = 0; ib < 16; ib++) {
      const b = (ib / 16) * Math.PI * 2
      const rr = R + tube * Math.cos(b)
      const y = rr * Math.sin(a)
      dots.push({
        x: rr * Math.cos(a),
        y,
        z: tube * Math.sin(b),
        nx: Math.cos(b) * Math.cos(a),
        ny: Math.cos(b) * Math.sin(a),
        nz: Math.sin(b),
        order: ((y + R + tube) / (2 * (R + tube))) * 0.42,
        kind: 0,
      })
    }
  }

  const G = 0.46
  const yG = R + tube + 0.28
  const crown = 0.18
  const table = 0.12
  const pav = 0.36
  const sides = 8
  const culet: V = { x: 0, y: yG - pav, z: 0 }
  for (let i = 0; i < sides; i++) {
    const a0 = (i / sides) * Math.PI * 2
    const a1 = ((i + 1) / sides) * Math.PI * 2
    const am = (a0 + a1) / 2
    const g0: V = { x: Math.cos(a0) * G, y: yG, z: Math.sin(a0) * G }
    const g1: V = { x: Math.cos(a1) * G, y: yG, z: Math.sin(a1) * G }
    const t0: V = { x: Math.cos(a0) * table, y: yG + crown, z: Math.sin(a0) * table }
    const t1: V = { x: Math.cos(a1) * table, y: yG + crown, z: Math.sin(a1) * table }
    const mid: V = { x: Math.cos(am) * table * 0.15, y: yG + crown, z: Math.sin(am) * table * 0.15 }
    addTri(dots, g0, g1, t1, 0.78, 1)
    addTri(dots, g0, t1, t0, 0.8, 1)
    addTri(dots, t0, t1, mid, 0.9, 1)
    addTri(dots, g0, culet, g1, 0.62, 1)
  }

  for (let k = 0; k < 4; k++) {
    const ang = (k / 4) * Math.PI * 2 + Math.PI / 4
    const px = Math.cos(ang) * (G + 0.05)
    const pz = Math.sin(ang) * (G + 0.05)
    for (let t = 0; t <= 10; t++) {
      const y = R + tube * 0.2 + (t / 10) * (yG + crown * 0.2 - (R + tube * 0.2))
      for (let q = 0; q < 6; q++) {
        const qq = (q / 6) * Math.PI * 2
        dots.push({
          x: px + Math.cos(qq) * 0.035,
          y,
          z: pz + Math.sin(qq) * 0.035,
          nx: Math.cos(qq),
          ny: 0,
          nz: Math.sin(qq),
          order: 0.5 + t * 0.008,
          kind: 0,
        })
      }
    }
  }
  return dots
}

export function Anillo() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const tilt = useRef(-0.38)
  const drag = useRef<{ y: number } | null>(null)
  const dots = useRef<Dot[]>(buildRing())
  const start = useRef(performance.now())

  useEffect(() => {
    let raf = 0
    const tick = (now: number) => {
      const c = canvas.current
      const ctx = c?.getContext('2d')
      if (c && ctx) {
        const head = Math.min(1, (now - start.current) / 4200)
        const spin = 0.15 + (now - start.current) * 0.00012
        paintGlyphs(ctx, dots.current, head, spin, tilt.current, c.width, c.height)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div
      className="piece piece-ink"
      onPointerDown={(e) => {
        drag.current = { y: e.clientY }
      }}
      onPointerUp={() => {
        drag.current = null
      }}
      onPointerMove={(e) => {
        if (!drag.current) return
        tilt.current += (e.clientY - drag.current.y) * 0.005
        drag.current = { y: e.clientY }
      }}
      onClick={() => {
        start.current = performance.now()
      }}
    >
      <canvas ref={canvas} className="piece-canvas" width={980} height={640} />
      <div className="piece-ui">
        <Back />
        <div>
          <p className="eyebrow">Anillo · @jin_22ee</p>
          <h1 className="exp-title">Will you</h1>
          <p className="exp-hint">Aro, cuatro grifas y un brillante. Arrastra para inclinarlo. Un clic lo vuelve a dibujar.</p>
        </div>
      </div>
    </div>
  )
}
