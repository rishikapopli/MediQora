import { useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'
const KEY = 'mediqora-theme'
const listeners = new Set<() => void>()

const read = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')

/** The choice is kept on this device only, and the first visit follows the system setting. */
export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector<HTMLMetaElement>('meta[name=theme-color]')?.setAttribute('content', theme === 'dark' ? '#170f1e' : '#fadbce')
  try { localStorage.setItem(KEY, theme) } catch { /* private mode: the choice lasts until the tab closes */ }
  listeners.forEach((l) => l())
}

/* With no saved choice, follow the system setting as it changes. */
if (typeof window !== 'undefined' && window.matchMedia) {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    let saved: string | null = null
    try { saved = localStorage.getItem(KEY) } catch { /* ignore */ }
    if (!saved) {
      document.documentElement.dataset.theme = e.matches ? 'dark' : 'light'
      document.querySelector<HTMLMetaElement>('meta[name=theme-color]')?.setAttribute('content', e.matches ? '#170f1e' : '#fadbce')
      listeners.forEach((l) => l())
    }
  })
}

export function useTheme(): [Theme, () => void] {
  const theme = useSyncExternalStore((cb) => { listeners.add(cb); return () => { listeners.delete(cb) } }, read)
  return [theme, () => setTheme(theme === 'dark' ? 'light' : 'dark')]
}
