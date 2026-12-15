import { MotionConfig } from 'framer-motion'
import { useCallback, useEffect, useState } from 'react'
import { api, type Me } from './api'
import { About, Footer } from './components/sections/About'
import { Demo } from './components/sections/Demo'
import { Doctors } from './components/sections/Doctors'
import { Faq } from './components/sections/Faq'
import { Features } from './components/sections/Features'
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

const NOBODY: Person = { name: '', lang: 'en', own: [] }

export default function App() {
  const [panel, setPanel] = useState<PanelId | null>(null)
  const route = useRoute()
  const [person, setPerson] = useState<Person>(NOBODY)
  const [me, setMe] = useState<Me | null>(null)
  const [checked, setChecked] = useState(false) // have we asked whether someone is signed in?
  const [notice, setNotice] = useState('')

  const enter = useCallback(async (account: Me) => {
    const { questions } = await api<{ questions: string[] }>('/questions')
    setPerson({ name: account.name, lang: account.lang, own: questions })
    setMe(account)
  }, [])
  const signedIn = (account: Me) => void enter(account).then(() => (location.hash = '#/app'))
  const signOut = () => (setMe(null), setPerson(NOBODY), (location.hash = '#top'))
  // Still signed in from before?
  useEffect(() => void api<Me>('/me').then(enter).catch(() => {}).finally(() => setChecked(true)), [enter])
  // Keep the account in step with what changes on screen, and say so if it could not be saved.
  const save = useCallback((path: string, method: string, body: object) =>
    void api(path, method, body).then(() => setNotice(''), (e: Error) => setNotice(`Not saved: ${e.message}`)), [])
  useEffect(() => {
    if (me) save('/questions', 'PUT', { questions: person.own })
  }, [me, person.own, save])
  useEffect(() => {
    if (me) save('/me', 'PATCH', { lang: person.lang })
  }, [me, person.lang, save])
  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" onClick={(e) => (e.preventDefault(), document.getElementById('main')?.focus())} className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-coral focus:px-4 focus:py-2 focus:text-plum-deep">Skip to content</a>
      {route === 'home' ? (
        <>
          <Nav />
          <main id="main" tabIndex={-1}>
            <Hero />
            <Demo />
            <Features />
            <How />
            <Explain />
            <History />
            <Patients />
            <Doctors />
            <Privacy />
            <Faq />
            <About />
          </main>
          <Footer onOpen={setPanel} />
        </>
      ) : route === 'login' ? (
        <Login onSignedIn={signedIn} />
      ) : route === 'start' ? (
        <Start onOpen={setPanel} onSignedIn={signedIn} />
      ) : me ? (
        <Dashboard view={route} person={person} setPerson={setPerson} me={me} onSignOut={signOut} notice={notice} />
      ) : checked ? (
        <Login onSignedIn={signedIn} />
      ) : (
        <p role="status" className="p-10 text-center">Loading…</p>
      )}
      <Panels open={panel} onClose={() => setPanel(null)} />
    </MotionConfig>
  )
}
