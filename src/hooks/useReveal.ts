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
        { y: 56, opacity: 0, filter: 'blur(6px)' },
        {
          y: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            toggleActions: 'play none none reverse',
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
