import { useEffect, useState } from 'react'

export type Route = 'home' | 'login' | 'start'
const read = (): Route => (location.hash === '#/login' ? 'login' : location.hash === '#/start' ? 'start' : 'home')

/** Two extra pages do not need a router: "#/login" and "#/start" are pages, any other hash is a section. */
export function useRoute() {
  const [route, setRoute] = useState<Route>(read)
  useEffect(() => {
    const change = () => setRoute(read())
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])

  useEffect(() => {
    document.title = { home: 'MediQora · Your health. Better understood.', login: 'Log in · MediQora', start: 'Get started · MediQora' }[route]
    const section = route === 'home' && location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null
    if (section) section.scrollIntoView()
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [route])

  return route
}
