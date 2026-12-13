import { MotionConfig } from 'framer-motion'
import { useState } from 'react'
import { Cloakroom } from './components/rooms/Cloakroom'
import { Entrance } from './components/rooms/Entrance'
import { Exit } from './components/rooms/Exit'
import { Nav } from './components/rooms/Nav'
import { Panels, type PanelId } from './components/rooms/Panels'
import { Papers } from './components/rooms/Papers'
import { Story } from './components/rooms/Story'
import { Visit } from './components/rooms/Visit'
import { Words } from './components/rooms/Words'

export default function App() {
  const [panel, setPanel] = useState<PanelId | null>(null)
  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-coral focus:px-4 focus:py-2 focus:text-plum-deep">Skip to content</a>
      <Nav onOpen={setPanel} />
      <main id="main">
        <Entrance onOpen={setPanel} />
        <Papers />
        <Words />
        <Story />
        <Visit />
        <Cloakroom />
      </main>
      <Exit onOpen={setPanel} />
      <Panels open={panel} onClose={() => setPanel(null)} />
    </MotionConfig>
  )
}
