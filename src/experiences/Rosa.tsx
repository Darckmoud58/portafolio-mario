import { Back } from './Back'

const LIVE = 'https://love-words-flower-theta.vercel.app'

/** Rosa tipográfica del reel: «I love you» en 117 idiomas (Arpita Tech AI). */
export function Rosa() {
  return (
    <div className="piece piece-ink" style={{ background: '#000', position: 'relative' }}>
      <iframe
        title="Love words flower"
        src={LIVE}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          border: 0,
        }}
        allow="fullscreen"
      />
      <div
        className="piece-ui"
        style={{
          pointerEvents: 'none',
          background: 'linear-gradient(180deg, rgba(0,0,0,.55), transparent 40%)',
        }}
      >
        <div style={{ pointerEvents: 'auto' }}>
          <Back />
        </div>
        <div>
          <p className="eyebrow">Rosa · tipografía · 117 idiomas</p>
          <h1 className="exp-title">I love you</h1>
          <p className="exp-hint">
            ~23 000 frases forman la flor. Arrastra al terminar. R reinicia. Crédito: Arpita Tech AI.
          </p>
          <p className="exp-hint" style={{ marginTop: '0.5rem' }}>
            <a href={LIVE} target="_blank" rel="noreferrer" style={{ color: '#ff6b8a' }}>
              Abrir a pantalla completa →
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
