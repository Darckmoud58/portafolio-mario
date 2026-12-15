import { useEffect, useState } from 'react'

const chapters = [
  { id: 'top', label: '01', name: 'Inicio' },
  { id: 'essence', label: '02', name: 'Esencia' },
  { id: 'work', label: '03', name: 'Trabajo' },
  { id: 'stack', label: '04', name: 'Stack' },
  { id: 'about', label: '05', name: 'Yo' },
  { id: 'contact', label: '06', name: 'Contacto' },
]

export function ScrollRail() {
  const [active, setActive] = useState('top')
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0)

      let current = 'top'
      const probe = window.scrollY + window.innerHeight * 0.38
      for (const c of chapters) {
        const el = document.getElementById(c.id)
        if (el && el.offsetTop <= probe) current = c.id
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <aside className="scroll-rail" aria-label="Capítulos">
      <div className="scroll-rail-track" aria-hidden>
        <i style={{ height: `${progress * 100}%` }} />
      </div>
      <ul>
        {chapters.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              className={active === c.id ? 'is-active' : undefined}
              data-cursor="grow"
              aria-label={c.name}
              onClick={() => {
                const el = document.getElementById(c.id)
                if (!el) return
                const top = el.getBoundingClientRect().top + window.scrollY - 72
                window.scrollTo({ top, behavior: 'smooth' })
              }}
            >
              <span>{c.label}</span>
              <em>{c.name}</em>
            </button>
          </li>
        ))}
      </ul>
    </aside>
  )
}
