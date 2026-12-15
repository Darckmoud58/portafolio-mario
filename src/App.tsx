import { lazy, Suspense, useCallback, useState } from 'react'
import { CustomCursor } from './components/CustomCursor'
import { Intro } from './components/Intro'
import { Nav } from './components/Nav'
import { Hero } from './components/Hero'
import { Marquee } from './components/Marquee'
import { Essence } from './components/Essence'
import { Work } from './components/Work'
import { Stack } from './components/Stack'
import { About } from './components/About'
import { Contact } from './components/Contact'
import { ScrollRail } from './components/ScrollRail'
import { useRoute, type PlayId } from './router'
import { useReveal } from './hooks/useReveal'

const Filo = lazy(() => import('./experiences/Film').then((m) => ({ default: m.Filo })))
const Peso = lazy(() => import('./experiences/Film').then((m) => ({ default: m.Peso })))
const Trazo = lazy(() => import('./experiences/Film').then((m) => ({ default: m.Trazo })))
const Sala = lazy(() => import('./experiences/Sala').then((m) => ({ default: m.Sala })))
const Rosa = lazy(() => import('./experiences/Rosa').then((m) => ({ default: m.Rosa })))
const Anillo = lazy(() => import('./experiences/Anillo').then((m) => ({ default: m.Anillo })))
const Ola = lazy(() => import('./experiences/Ola').then((m) => ({ default: m.Ola })))
const Logo = lazy(() => import('./experiences/Logo').then((m) => ({ default: m.Logo })))
const Taller = lazy(() => import('./experiences/Taller').then((m) => ({ default: m.Taller })))

function Play({ id }: { id: PlayId }) {
  if (id === 'filo') return <Filo />
  if (id === 'peso') return <Peso />
  if (id === 'trazo') return <Trazo />
  if (id === 'sala') return <Sala />
  if (id === 'rosa') return <Rosa />
  if (id === 'anillo') return <Anillo />
  if (id === 'logo') return <Logo />
  if (id === 'taller') return <Taller />
  return <Ola />
}

function Home() {
  const [armed, setArmed] = useState(false)
  const onIntroDone = useCallback(() => setArmed(true), [])
  useReveal(armed)

  return (
    <>
      {!armed && <Intro onDone={onIntroDone} />}
      <Nav />
      <ScrollRail />
      <main className={armed ? 'site-armed' : 'site-waiting'}>
        <Hero armed={armed} />
        <Marquee />
        <Essence />
        <div data-reveal>
          <Work />
        </div>
        <div data-reveal>
          <Stack />
        </div>
        <About />
        <Contact />
      </main>
    </>
  )
}

export default function App() {
  const route = useRoute()

  return (
    <>
      <CustomCursor />
      {route === 'home' ? (
        <Home />
      ) : (
        <Suspense fallback={<div className="exp-loading">Cargando la pieza…</div>}>
          <Play id={route} />
        </Suspense>
      )}
    </>
  )
}
