import { featuredProjects, projects, type Project } from '../data/projects'
import { go } from '../router'

function openLive(project: Project) {
  if (!project.live) return
  if (project.live.startsWith('/')) go(project.live)
  else window.open(project.live, '_blank', 'noreferrer')
}

function BentoCard({ project, featured }: { project: Project; featured?: boolean }) {
  return (
    <article
      className={`bento${featured ? ' bento-hero' : ''}`}
      style={{ ['--accent' as string]: project.accent }}
      data-cursor="grow"
    >
      <div className="bento-glow" aria-hidden />
      <header className="bento-meta">
        <span>{project.year}</span>
        <span>{project.kind}</span>
      </header>
      <h3>{project.title}</h3>
      <p className="bento-sub">{project.subtitle}</p>
      <p className="bento-desc">{project.description}</p>
      <ul className="bento-stack">
        {project.stack.slice(0, featured ? 5 : 3).map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <div className="bento-links">
        {project.live && (
          <button type="button" className="bento-btn" onClick={() => openLive(project)}>
            Abrir
          </button>
        )}
        {project.repo && (
          <a href={project.repo} target="_blank" rel="noreferrer">
            Código ↗
          </a>
        )}
      </div>
    </article>
  )
}

export function Work() {
  const list = featuredProjects.length ? featuredProjects : projects.slice(0, 8)
  const [hero, ...rest] = list
  const more = projects.filter((p) => !p.featured)

  return (
    <section className="work work-bento" id="work">
      <div className="work-head" data-reveal>
        <p className="eyebrow">Selected work</p>
        <h2>
          Piezas que <em>pesan</em>
        </h2>
        <p className="lede">Productos, experimentos 3D y sistemas. Cada una pide entrar, no solo mirar.</p>
      </div>

      <div className="bento-grid" data-reveal>
        {hero && <BentoCard project={hero} featured />}
        {rest.map((p) => (
          <BentoCard key={p.id} project={p} />
        ))}
      </div>

      {more.length > 0 && (
        <div className="work-more" data-reveal>
          <p className="eyebrow">También</p>
          <ul className="more-list">
            {more.map((p) => (
              <li key={p.id}>
                <span className="more-title">{p.title}</span>
                <span className="more-sub">{p.subtitle}</span>
                <span className="more-year">{p.year}</span>
                {p.repo && (
                  <a href={p.repo} target="_blank" rel="noreferrer" data-cursor="grow">
                    ↗
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
