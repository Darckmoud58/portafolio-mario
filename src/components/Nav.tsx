import { useEffect, useState } from 'react'
import { site } from '../data/site'

const links = [
  { href: '#work', label: 'Trabajo' },
  { href: '#stack', label: 'Stack' },
  { href: '#about', label: 'Sobre mí' },
  { href: '#contact', label: 'Contacto' },
]

export function Nav() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`nav${scrolled ? ' is-scrolled' : ''}`}>
      <a className="nav-brand" href="#top" data-cursor="grow">
        {site.name.split(' ')[0]}
        <span>.</span>
      </a>
      <nav className="nav-links" aria-label="Principal">
        {links.map((l) => (
          <a key={l.href} href={l.href} data-cursor="grow">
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
