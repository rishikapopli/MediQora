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

export default function App() {
  const [panel, setPanel] = useState<PanelId | null>(null)
  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-coral focus:px-4 focus:py-2 focus:text-plum-deep">Skip to content</a>
      <Nav onOpen={setPanel} />
      <main id="main">
        <Hero onOpen={setPanel} />
        <How />
        <Explain />
        <History />
        <Patients />
        <Doctors />
        <Privacy />
        <About onOpen={setPanel} />
      </main>
      <Footer onOpen={setPanel} />
      <Panels open={panel} onClose={() => setPanel(null)} />
    </MotionConfig>
  )
}
