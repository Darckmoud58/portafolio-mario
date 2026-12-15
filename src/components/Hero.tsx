import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { site } from '../data/site'

const OrbitalScene = lazy(() =>
  import('./OrbitalScene').then((m) => ({ default: m.OrbitalScene })),
)

export function Hero({ armed }: { armed: boolean }) {
  const [mouse, setMouse] = useState({ x: 0, y: 0 })
  const stage = useRef<HTMLElement>(null)
  const copy = useRef<HTMLDivElement>(null)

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
    if (!armed || !copy.current) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.from('.hero-name', { y: 60, opacity: 0, duration: 0.85 })
        .from('.hero-attitude span', { y: 40, opacity: 0, duration: 0.7, stagger: 0.08 }, '-=0.35')
        .from('.hero-line', { y: 20, opacity: 0, duration: 0.55 }, '-=0.25')
        .from('.hero-actions a', { y: 16, opacity: 0, duration: 0.45, stagger: 0.08 }, '-=0.2')
        .from('.hero-hint, .hero-scroll', { opacity: 0, duration: 0.5 }, '-=0.1')
    }, stage)
    return () => ctx.revert()
  }, [armed])

  return (
    <section className="hero" id="top" ref={stage}>
      <div className="hero-scene" aria-hidden>
        <Suspense fallback={<div className="hero-fallback" />}>
          <OrbitalScene mouse={mouse} />
        </Suspense>
      </div>
      <div className="hero-veil" aria-hidden />
      <div className="hero-grain" aria-hidden />

      <div className="hero-copy" ref={copy}>
        <p className="eyebrow hero-eyebrow">{site.role}</p>
        <h1 className="hero-name">
          {site.name.split(' ')[0]}
          <em>.</em>
        </h1>
        <p className="hero-attitude" aria-label="I hate boring websites">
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
      </div>

      <p className="hero-hint" aria-hidden>
        mueve el cursor · la escena responde
      </p>

      <div className="hero-scroll" aria-hidden>
        <span>scroll</span>
        <i />
      </div>
    </section>
  )
}
