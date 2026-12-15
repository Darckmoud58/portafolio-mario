import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { site } from '../data/site'

const OrbitalScene = lazy(() =>
  import('./OrbitalScene').then((m) => ({ default: m.OrbitalScene })),
)

export function Hero({ armed }: { armed: boolean }) {
  const [mouse, setMouse] = useState({ x: 0, y: 0 })
  const stage = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = stage.current
    if (!el) return
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      setMouse({
        x: ((e.clientX - r.left) / r.width) * 2 - 1,
        y: -(((e.clientY - r.top) / r.height) * 2 - 1),
      })
    }
    el.addEventListener('pointermove', onMove)
    return () => el.removeEventListener('pointermove', onMove)
  }, [])

  useEffect(() => {
    if (!armed || !stage.current) return
    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .from('.hero-name', { y: 70, opacity: 0, duration: 0.8 })
        .from('.hero-attitude span', { y: 36, opacity: 0, duration: 0.55, stagger: 0.07 }, '-=0.35')
        .from('.hero-line, .hero-actions, .hero-meta', { y: 18, opacity: 0, duration: 0.5, stagger: 0.06 }, '-=0.2')
    }, stage)
    return () => ctx.revert()
  }, [armed])

  return (
    <section className="hero hero-split" id="top" ref={stage}>
      <div className="hero-scene" aria-hidden>
        <Suspense fallback={<div className="hero-fallback" />}>
          <OrbitalScene mouse={mouse} />
        </Suspense>
      </div>
      <div className="hero-veil" aria-hidden />

      <div className="hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">{site.location} · {site.role}</p>
          <h1 className="hero-name">
            {site.name.split(' ')[0]}
            <em>.</em>
          </h1>
          <p className="hero-attitude">
            <span>I hate</span>
            <span>
              boring <em>websites.</em>
            </span>
          </p>
          <p className="hero-line">{site.tagline}</p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="#work" data-cursor="grow">
              Ver el trabajo
            </a>
            <a className="btn btn-ghost" href="#contact" data-cursor="grow">
              Hablemos
            </a>
          </div>
          <p className="hero-meta">@{site.handle} · WebGL · PWA · 3D</p>
        </div>

        <div className="hero-side" aria-hidden>
          <p className="hero-side-label">Escena viva</p>
          <p className="hero-side-hint">El blob responde al cursor</p>
        </div>
      </div>

      <div className="hero-scroll" aria-hidden>
        <span>scroll</span>
        <i />
      </div>
    </section>
  )
}
