import { site } from '../data/site'

export function About() {
  return (
    <section className="about" id="about">
      <div className="about-grid" data-reveal>
        <div>
          <p className="eyebrow">Sobre mí</p>
          <h2>
            No una lista de links.
            <br />
            Una <em>experiencia</em>.
          </h2>
        </div>
        <div className="about-copy">
          <p>{site.blurb}</p>
          <p>
            Del e-commerce al kiosco, de Angular a WebGL. También construyo{' '}
            <strong>Ultron</strong>, mi ente local con HUD 3D. Tipografía con intención,
            movimiento con propósito, cero relleno.
          </p>
          <ul className="about-stats">
            {site.stats.map((s) => (
              <li key={s.label}>
                <strong>{s.value}</strong>
                <span>{s.label}</span>
              </li>
            ))}
          </ul>
          <p className="about-loc">
            {site.location} · @{site.handle}
          </p>
        </div>
      </div>
    </section>
  )
}
