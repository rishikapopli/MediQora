import { useEffect, useState } from 'react'

const PAGES = {
  '#/login': 'login',
  '#/start': 'start',
  '#/app': 'today',
  '#/app/reports': 'reports',
  '#/app/trends': 'trends',
  '#/app/questions': 'questions',
  '#/app/medicines': 'medicines',
  '#/app/glossary': 'glossary',
  '#/app/settings': 'settings',
} as const
export type Route = 'home' | (typeof PAGES)[keyof typeof PAGES]
const TITLES: Record<Route, string> = { home: 'MediQora · Your health. Better understood.', login: 'Log in · MediQora', start: 'Get started · MediQora', today: 'Home · MediQora', reports: 'My reports · MediQora', trends: 'Trends · MediQora', questions: 'Questions · MediQora', medicines: 'Medicine research · MediQora', glossary: 'Glossary · MediQora', settings: 'Settings · MediQora' }
const read = (): Route => PAGES[location.hash as keyof typeof PAGES] ?? 'home'

/** A few pages do not need a router: hashes starting "#/" are pages, any other hash is a section. */
export function useRoute() {
  const [route, setRoute] = useState<Route>(read)
  useEffect(() => {
    const change = () => setRoute(read())
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])

  useEffect(() => {
    document.title = TITLES[route]
    const section = route === 'home' && location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null
    if (section) section.scrollIntoView()
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [route])

  return route
}
