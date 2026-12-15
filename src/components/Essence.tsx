import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { go } from '../router'

gsap.registerPlugin(ScrollTrigger)

const acts = [
  {
    kicker: 'Acto 01',
    title: 'Odio lo plano.',
    body: 'Si se siente plantilla, no sale del taller. Tipografía, atmósfera y timing antes que widgets.',
  },
  {
    kicker: 'Acto 02',
    title: 'El medio es el mensaje.',
    body: 'Una sola timeline mueve escena y cámara. Scroll como guión, no como lista infinita.',
  },
  {
    kicker: 'Acto 03',
    title: 'Luego te doy el control.',
    body: 'Primero la historia. Después orbit, drag, replay. Interacción con sentido, cero ruido.',
  },
]

/** Capítulos sticky: la esencia del taller se lee con el scroll. */
export function Essence() {
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const section = root.current
    const rail = stage.current
    if (!section || !rail) return

    const panels = gsap.utils.toArray<HTMLElement>('.essence-act', rail)
    const mm = gsap.matchMedia()

    mm.add('(min-width: 860px)', () => {
      const tween = gsap.to(panels, {
        xPercent: -100 * (panels.length - 1),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${section.offsetWidth * (panels.length - 0.35)}`,
          pin: true,
          scrub: 0.85,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })
      return () => {
        tween.scrollTrigger?.kill()
        tween.kill()
      }
    })

    return () => mm.revert()
  }, [])

  return (
    <section className="essence" id="essence" ref={root}>
      <div className="essence-head">
        <p className="eyebrow">Esencia del taller</p>
        <h2>
          Nos define lo que <em>no</em> publicamos
        </h2>
      </div>

      <div className="essence-stage" ref={stage}>
        {acts.map((a, i) => (
          <article className="essence-act" key={a.kicker}>
            <p className="essence-kicker">{a.kicker}</p>
            <h3>{a.title}</h3>
            <p>{a.body}</p>
            <span className="essence-index" aria-hidden>
              {String(i + 1).padStart(2, '0')}
            </span>
          </article>
        ))}
      </div>

      <div className="essence-cta">
        <button type="button" className="btn btn-primary" data-cursor="grow" onClick={() => go('/play/taller')}>
          Entrar al manifiesto
        </button>
        <p>Pieza scroll-driven · /play/taller</p>
      </div>
    </section>
  )
}
