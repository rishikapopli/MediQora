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
  '#/app/saved': 'saved',
  '#/app/profile': 'profile',
  '#/app/settings': 'profile', // an older link
} as const
export type Route = 'home' | (typeof PAGES)[keyof typeof PAGES]
const TITLES: Record<Route, string> = { home: 'MediQora · Your health. Better understood.', login: 'Log in · MediQora', start: 'Get started · MediQora', today: 'Home · MediQora', reports: 'My reports · MediQora', trends: 'Trends · MediQora', questions: 'Questions · MediQora', medicines: 'MediDrug · MediQora', glossary: 'MediGlossary · MediQora', saved: 'Saved · MediQora', profile: 'Profile and settings · MediQora' }
/* The glossary and medicines have pages beneath them, such as one per word. */
const read = (hash: string): Route =>
  PAGES[hash as keyof typeof PAGES] ?? (hash.startsWith('#/app/glossary/') ? 'glossary' : hash.startsWith('#/app/medicines/') ? 'medicines' : 'home')

/** A few pages do not need a router: hashes starting "#/" are pages, any other hash is a section. */
export function useRoute() {
  const [hash, setHash] = useState(location.hash)
  const route = read(hash)
  useEffect(() => {
    const change = () => setHash(location.hash)
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])

  useEffect(() => {
    document.title = TITLES[route]
    const section = route === 'home' && hash.length > 1 ? document.getElementById(hash.slice(1)) : null
    if (section) section.scrollIntoView()
    else if (route !== 'home' || !hash) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [route, hash])

  return route
}
