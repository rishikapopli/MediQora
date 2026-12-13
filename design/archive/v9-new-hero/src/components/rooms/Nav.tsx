import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Logo } from '../brand/Logo'
import type { PanelId } from './Panels'

export const ROOMS = [
  ['#papers', '1', 'Your papers'],
  ['#words', '2', 'Your words'],
  ['#story', '3', 'Your story'],
  ['#visit', '4', 'Your visit'],
  ['#private', '5', 'Your privacy'],
] as const

/* A link goes to its section; where that section is not built yet, it says so. */
const LINKS: { label: string; href?: string; panel?: PanelId }[] = [
  { label: 'Product', href: '#papers' },
  { label: 'How it works', href: '#words' },
  { label: 'For patients', href: '#visit' },
  { label: 'For doctors', panel: 'doctors' },
  { label: 'About', panel: 'about' },
]

export function Nav({ onOpen }: { onOpen: (p: PanelId) => void }) {
  const [menu, setMenu] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  const open = (p: PanelId) => {
    setMenu(false)
    onOpen(p)
  }
  const item = (l: (typeof LINKS)[number], className: string) =>
    l.href ? (
      <a href={l.href} onClick={() => setMenu(false)} className={className}>{l.label}</a>
    ) : (
      <button type="button" onClick={() => open(l.panel!)} className={`${className} text-left`}>{l.label}</button>
    )

  return (
    <header className={`fixed inset-x-0 top-0 z-40 text-plum transition-[background-color,box-shadow] duration-300 ${scrolled || menu ? 'bg-porcelain shadow-[0_1px_0_var(--color-rule)]' : ''}`}>
      <nav aria-label="Main" className="wrap flex h-20 items-center justify-between gap-4">
        <a href="#top" aria-label="MediQora home" onClick={() => setMenu(false)}><Logo /></a>
        <ul className="hidden items-center gap-9 text-sm lg:flex">
          {LINKS.map((l) => <li key={l.label}>{item(l, 'py-2 text-plum/80 decoration-coral-deep decoration-2 underline-offset-8 hover:text-plum hover:underline')}</li>)}
        </ul>
        <div className="flex items-center gap-2 sm:gap-6">
          <button type="button" onClick={() => open('login')} className="hidden min-h-11 text-sm font-semibold hover:underline sm:block">Log in</button>
          <button type="button" onClick={() => open('start')} className="min-h-11 rounded-full border border-plum px-5 text-sm font-semibold whitespace-nowrap hover:bg-plum hover:text-porcelain">Get started</button>
          <button type="button" className="grid h-11 w-11 place-items-center lg:hidden" aria-expanded={menu} aria-label={menu ? 'Close menu' : 'Open menu'} onClick={() => setMenu(!menu)}>
            {menu ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>
      {menu && (
        <ul className="wrap pb-5 lg:hidden">
          {LINKS.map((l) => <li key={l.label} className="border-t border-rule">{item(l, 'block w-full py-3 font-serif text-3xl')}</li>)}
          <li className="border-t border-rule sm:hidden"><button type="button" onClick={() => open('login')} className="block w-full py-3 text-left font-serif text-3xl">Log in</button></li>
        </ul>
      )}
    </header>
  )
}
