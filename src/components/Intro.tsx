import { useEffect, useState } from 'react'
import gsap from 'gsap'
import { site } from '../data/site'

/** Cortina corta — marca y fuera. */
export function Intro({ onDone }: { onDone: () => void }) {
  const [gone, setGone] = useState(false)

  useEffect(() => {
    const tl = gsap.timeline({
      onComplete: () => {
        setGone(true)
        onDone()
      },
    })
    tl.fromTo('.intro-mark', { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out' })
      .to('.intro-panel', { yPercent: -110, duration: 0.7, ease: 'power4.inOut' }, '+=0.35')
    return () => {
      tl.kill()
    }
  }, [onDone])

  if (gone) return null

  return (
    <div className="intro" aria-hidden>
      <div className="intro-panel">
        <p className="intro-mark">
          {site.name.split(' ')[0]}
          <em>.</em>
        </p>
      </div>
    </div>
  )
}
