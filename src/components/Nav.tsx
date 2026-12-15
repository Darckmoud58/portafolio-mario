import { useEffect, useState } from 'react'
import { site } from '../data/site'

const links = [
  { href: '#essence', id: 'essence', label: 'Esencia' },
  { href: '#work', id: 'work', label: 'Trabajo' },
  { href: '#stack', id: 'stack', label: 'Stack' },
  { href: '#about', id: 'about', label: 'Sobre mí' },
  { href: '#contact', id: 'contact', label: 'Contacto' },
]

function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  const top = el.getBoundingClientRect().top + window.scrollY - 72
  window.scrollTo({ top, behavior: 'smooth' })
}

export function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [progress, setProgress] = useState(0)
  const [active, setActive] = useState('top')

  useEffect(() => {
    const ids = ['top', ...links.map((l) => l.id)]
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el)

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0)
      setScrolled(window.scrollY > 28)

      let current = 'top'
      const probe = window.scrollY + window.innerHeight * 0.35
      for (const el of sections) {
        if (el.offsetTop <= probe) current = el.id
      }
      setActive(current)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <header className={`nav${scrolled ? ' is-scrolled' : ''}`}>
      <div className="nav-progress" aria-hidden>
        <i style={{ transform: `scaleX(${progress})` }} />
      </div>

      <a
        className="nav-brand"
        href="#top"
        data-cursor="grow"
        onClick={(e) => {
          e.preventDefault()
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
      >
        {site.name.split(' ')[0]}
        <span>.</span>
      </a>

      <nav className="nav-links" aria-label="Principal">
        {links.map((l) => (
          <a
            key={l.href}
            href={l.href}
            className={active === l.id ? 'is-active' : undefined}
            data-cursor="grow"
            onClick={(e) => {
              e.preventDefault()
              scrollToId(l.id)
            }}
          >
            {l.label}
          </a>
        ))}
      </nav>

      <a
        className="nav-cta"
        href={site.github}
        target="_blank"
        rel="noreferrer"
        data-cursor="grow"
      >
        GitHub ↗
      </a>
    </header>
  )
}
