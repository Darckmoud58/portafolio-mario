import { useEffect, useState } from 'react'
import gsap from 'gsap'
import { site } from '../data/site'

/** Cortina de entrada: marca → revelación del sitio. */
export function Intro({ onDone }: { onDone: () => void }) {
  const [gone, setGone] = useState(false)

  useEffect(() => {
    const tl = gsap.timeline({
      onComplete: () => {
        setGone(true)
        onDone()
      },
    })
    tl.fromTo('.intro-mark', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' })
      .fromTo('.intro-sub', { opacity: 0 }, { opacity: 1, duration: 0.4 }, '-=0.2')
      .to('.intro-mark', { letterSpacing: '0.12em', duration: 0.55, ease: 'power2.inOut' }, '+=0.15')
      .to('.intro-panel', { yPercent: -105, duration: 0.95, ease: 'power4.inOut' }, '+=0.25')
      .to('.intro-glow', { opacity: 0, duration: 0.4 }, '-=0.5')
    return () => {
      tl.kill()
    }
  }, [onDone])

  if (gone) return null

  return (
    <div className="intro" aria-hidden>
      <div className="intro-glow" />
      <div className="intro-panel">
        <p className="intro-sub">{site.role}</p>
        <p className="intro-mark">
          {site.name.split(' ')[0]}
          <em>.</em>
        </p>
      </div>
    </div>
  )
}
