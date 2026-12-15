import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Back } from './Back'
import { go } from '../router'

gsap.registerPlugin(ScrollTrigger)

const beats = [
  { word: 'TALLER', note: 'No fábrica de plantillas.' },
  { word: 'RITMO', note: 'Una timeline. Cámara y objeto juntos.' },
  { word: 'MATERIA', note: 'Tipo, luz, niebla, grano — no cards.' },
  { word: 'MANOS', note: 'Después del climax, el control es tuyo.' },
]

/** Página manifiesto: scroll = guión. Esencia del portafolio. */
export function Taller() {
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.taller-beat').forEach((beat) => {
        const word = beat.querySelector('.taller-word')
        const note = beat.querySelector('.taller-note')
        gsap
          .timeline({
            scrollTrigger: {
              trigger: beat,
              start: 'top 70%',
              end: 'bottom 35%',
              scrub: true,
            },
          })
          .fromTo(word, { y: 80, opacity: 0.15, scale: 0.92 }, { y: 0, opacity: 1, scale: 1, ease: 'none' }, 0)
          .fromTo(note, { y: 24, opacity: 0 }, { y: 0, opacity: 1, ease: 'none' }, 0.15)
      })

      gsap.to('.taller-progress i', {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
        },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <main className="taller" ref={root}>
      <Back />
      <div className="taller-progress" aria-hidden>
        <i />
      </div>

      <header className="taller-hero">
        <p className="eyebrow">Manifiesto</p>
        <h1>
          Si se siente plano,
          <br />
          <em>no sale.</em>
        </h1>
        <p className="taller-lede">Scroll. Cada acto es una decisión de oficio.</p>
      </header>

      {beats.map((b) => (
        <section className="taller-beat" key={b.word}>
          <h2 className="taller-word">{b.word}</h2>
          <p className="taller-note">{b.note}</p>
        </section>
      ))}

      <footer className="taller-end">
        <p>Así trabajamos en el taller de Mario.</p>
        <button
          type="button"
          className="btn btn-primary"
          data-cursor="grow"
          onClick={() => go('/')}
        >
          Volver al portafolio
        </button>
      </footer>
    </main>
  )
}
