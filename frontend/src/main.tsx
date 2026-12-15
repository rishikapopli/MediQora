import { lazy, StrictMode, Suspense, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

/* The design lab lives at #/design-lab and is loaded only when asked for. It never touches the app below. */
const DesignLab = lazy(() => import('./design-lab'))

function Root() {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const change = () => setHash(location.hash)
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  return hash.startsWith('#/design-lab') ? (
    <Suspense fallback={<p role="status" className="p-10 text-center">Loading the design lab…</p>}>
      <DesignLab hash={hash} />
    </Suspense>
  ) : (
    <App />
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
