import { lazy, StrictMode, Suspense, useEffect, useState } from 'react'
import { Analytics, type BeforeSend } from '@vercel/analytics/react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

/* The design lab lives at #/design-lab and is loaded only when asked for. It never touches the app below. */
const DesignLab = lazy(() => import('./design-lab'))

/* Counts visits on the deployed site only (it does nothing on a computer running `npm run dev`).
   Everything after the address is cut off first, so no page inside the app, search or id is ever sent. */
const addressOnly: BeforeSend = (event) => ({ ...event, url: event.url.split('#')[0].split('?')[0] })

function Root() {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const change = () => setHash(location.hash)
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  return (
    <>
      {hash.startsWith('#/design-lab') ? (
        <Suspense fallback={<p role="status" className="p-10 text-center">Loading the design lab…</p>}>
          <DesignLab hash={hash} />
        </Suspense>
      ) : (
        <App />
      )}
      <Analytics beforeSend={addressOnly} />
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
