import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/** Revela elementos `[data-reveal]` al entrar al viewport. */
export function useReveal(ready: boolean) {
  useEffect(() => {
    if (!ready) return
    const els = gsap.utils.toArray<HTMLElement>('[data-reveal]')
    const triggers = els.map((el) =>
      gsap.fromTo(
        el,
        { y: 48, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            toggleActions: 'play none none none',
          },
        },
      ),
    )
    return () => {
      triggers.forEach((t) => t.scrollTrigger?.kill())
      triggers.forEach((t) => t.kill())
    }
  }, [ready])
}
