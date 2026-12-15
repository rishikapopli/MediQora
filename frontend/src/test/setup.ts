import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, vi } from 'vitest'

/* jsdom does not have these browser features; the app only needs them to exist. */
class Observer { observe() {} unobserve() {} disconnect() {} takeRecords() { return [] } }
vi.stubGlobal('ResizeObserver', Observer)
vi.stubGlobal('IntersectionObserver', Observer)
window.scrollTo = vi.fn() as unknown as typeof window.scrollTo
Element.prototype.scrollIntoView = vi.fn()
HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', '') }
HTMLDialogElement.prototype.close = function () { this.removeAttribute('open') }

type Listener = (e: { matches: boolean }) => void
export const system = { dark: false, listeners: new Set<Listener>() }
window.matchMedia = ((query: string) => ({
  get matches() { return query.includes('dark') ? system.dark : false },
  media: query, onchange: null,
  addEventListener: (_: string, l: Listener) => system.listeners.add(l),
  removeEventListener: (_: string, l: Listener) => system.listeners.delete(l),
  addListener: () => {}, removeListener: () => {}, dispatchEvent: () => false,
})) as unknown as typeof window.matchMedia

beforeEach(() => {
  localStorage.clear()
  delete document.documentElement.dataset.theme
  location.hash = ''
})
afterEach(() => vi.unstubAllGlobals())
