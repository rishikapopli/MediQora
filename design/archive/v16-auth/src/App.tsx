import { MotionConfig } from 'framer-motion'
import { useState } from 'react'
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
import { useRoute } from './useRoute'

export default function App() {
  const [panel, setPanel] = useState<PanelId | null>(null)
  const route = useRoute()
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
        <Login />
      ) : (
        <Start onOpen={setPanel} />
      )}
      <Panels open={panel} onClose={() => setPanel(null)} />
    </MotionConfig>
  )
}
