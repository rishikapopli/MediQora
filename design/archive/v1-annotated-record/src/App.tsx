import { MotionConfig } from 'framer-motion'
import { useState } from 'react'
import { Approach } from './components/sections/Approach'
import { Capabilities } from './components/sections/Capabilities'
import { FeatureIndex } from './components/sections/FeatureIndex'
import { FinalCta } from './components/sections/FinalCta'
import { Footer } from './components/sections/Footer'
import { Hero } from './components/sections/Hero'
import { Journey } from './components/sections/Journey'
import { Nav } from './components/sections/Nav'
import { Panels, type PanelId } from './components/sections/Panels'
import { Problem } from './components/sections/Problem'
import { Timeline } from './components/sections/Timeline'
import { Trust } from './components/sections/Trust'
import { Voices } from './components/sections/Voices'
import { Workspace } from './components/sections/Workspace'

export default function App() {
  const [panel, setPanel] = useState<PanelId | null>(null)
  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sheet">Skip to content</a>
      <Nav onOpen={setPanel} />
      <main id="main">
        <Hero onOpen={setPanel} />
        <Problem />
        <Approach />
        <Capabilities />
        <Voices />
        <Journey />
        <Workspace />
        <Timeline />
        <Trust />
        <FeatureIndex />
        <FinalCta onOpen={setPanel} />
      </main>
      <Footer onOpen={setPanel} />
      <Panels open={panel} onClose={() => setPanel(null)} />
    </MotionConfig>
  )
}
