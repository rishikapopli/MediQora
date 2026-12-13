import { MotionConfig } from 'framer-motion'
import { useState } from 'react'
import { Audiences } from './components/sections/Audiences'
import { FinalCta } from './components/sections/FinalCta'
import { Footer } from './components/sections/Footer'
import { Hero } from './components/sections/Hero'
import { How } from './components/sections/How'
import { Nav } from './components/sections/Nav'
import { Panels, type PanelId } from './components/sections/Panels'
import { Showcase } from './components/sections/Showcase'
import { Story } from './components/sections/Story'
import { Strip } from './components/sections/Strip'
import { Timeline } from './components/sections/Timeline'
import { Trust } from './components/sections/Trust'

export default function App() {
  const [panel, setPanel] = useState<PanelId | null>(null)
  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-coral focus:px-4 focus:py-2 focus:text-plum-deep">Skip to content</a>
      <Nav onOpen={setPanel} />
      <main id="main">
        <Hero onOpen={setPanel} />
        <Strip />
        <Story />
        <How />
        <Showcase />
        <Timeline />
        <Audiences />
        <Trust />
        <FinalCta onOpen={setPanel} />
      </main>
      <Footer onOpen={setPanel} />
      <Panels open={panel} onClose={() => setPanel(null)} />
    </MotionConfig>
  )
}
