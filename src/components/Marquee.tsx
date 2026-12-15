export function Marquee() {
  const items = [
    'Odio lo plano',
    'Timeline única',
    'Scroll = guión',
    'Atmósfera',
    'WebGL',
    'PWAs',
    'Logo reveals',
    'Control después',
    'Ultron',
    'Taller vivo',
  ]
  const line = [...items, ...items]

  return (
    <div className="marquee" aria-hidden>
      <div className="marquee-track">
        {line.map((t, i) => (
          <span key={`${t}-${i}`}>
            {t}
            <em>✦</em>
          </span>
        ))}
      </div>
    </div>
  )
}
