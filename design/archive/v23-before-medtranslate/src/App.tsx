import { MotionConfig } from 'framer-motion'
import { useCallback, useEffect, useState } from 'react'
import { api, type Me } from './api'
import { About, Footer } from './components/sections/About'
import { Doctors } from './components/sections/Doctors'
import { Explain } from './components/sections/Explain'
import { Hero } from './components/sections/Hero'
import { History } from './components/sections/History'
import { How } from './components/sections/How'
import { Nav } from './components/sections/Nav'
import { Panels, type PanelId } from './components/sections/Panels'
import { Patients } from './components/sections/Patients'
import { Privacy } from './components/sections/Privacy'
import { Login } from './components/auth/Login'
import { Start } from './components/auth/Start'
import { Dashboard, type Person } from './components/app/Dashboard'
import { useRoute } from './useRoute'

const SAMPLE: Person = { name: 'Asha', lang: 'en', picked: [0, 1], own: [] }

export default function App() {
  const [panel, setPanel] = useState<PanelId | null>(null)
  const route = useRoute()
  // Signed out, this is the sample person, held in memory only.
  const [person, setPerson] = useState<Person>(SAMPLE)
  const [me, setMe] = useState<Me | null>(null)

  const enter = useCallback(async (account: Me) => {
    const { questions } = await api<{ questions: string[] }>('/questions')
    setPerson({ name: account.name, lang: account.lang, picked: [], own: questions })
    setMe(account)
  }, [])
  const signedIn = (account: Me) => void enter(account).then(() => (location.hash = '#/app'))
  const signOut = () => (setMe(null), setPerson(SAMPLE), (location.hash = '#top'))
  // Still signed in from before? A missing backend just means the sample.
  useEffect(() => void api<Me>('/me').then(enter).catch(() => {}), [enter])
  // Keep the account in step with what changes on screen.
  useEffect(() => {
    if (me) api('/questions', 'PUT', { questions: person.own }).catch(() => {})
  }, [me, person.own])
  useEffect(() => {
    if (me) api('/me', 'PATCH', { lang: person.lang }).catch(() => {})
  }, [me, person.lang])
  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" onClick={(e) => (e.preventDefault(), document.getElementById('main')?.focus())} className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-coral focus:px-4 focus:py-2 focus:text-plum-deep">Skip to content</a>
      {route === 'home' ? (
        <>
          <Nav />
          <main id="main" tabIndex={-1}>
            <Hero />
            <How />
            <Explain />
            <History />
            <Patients />
            <Doctors />
            <Privacy />
            <About />
          </main>
          <Footer onOpen={setPanel} />
        </>
      ) : route === 'login' ? (
        <Login onSignedIn={signedIn} />
      ) : route === 'start' ? (
        <Start onOpen={setPanel} onSignedIn={signedIn} />
      ) : (
        <Dashboard view={route} person={person} setPerson={setPerson} me={me} onSignOut={signOut} />
      )}
      <Panels open={panel} onClose={() => setPanel(null)} />
    </MotionConfig>
  )
}
