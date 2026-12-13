import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Logo } from '../brand/Logo'
import { Button } from '../ui/Button'
import type { PanelId } from './Panels'

export const NAV_LINKS = [
  ['#product', 'Product'],
  ['#how', 'How it works'],
  ['#features', 'Features'],
  ['#patients', 'For Patients'],
  ['#doctors', 'For Doctors'],
  ['#about', 'About'],
] as const

export function Nav({ onOpen }: { onOpen: (p: PanelId) => void }) {
  const [menu, setMenu] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  useEffect(() => {
    document.body.style.overflow = menu ? 'hidden' : ''
  }, [menu])

  const open = (p: PanelId) => {
    setMenu(false)
    onOpen(p)
  }
  const light = scrolled && !menu // over porcelain once the page moves

  return (
    <header className={`fixed inset-x-0 top-0 z-40 transition-[background-color,color,box-shadow] duration-500 ${menu ? 'on-dark bg-plum text-porcelain' : light ? 'bg-porcelain text-plum shadow-[0_1px_0_var(--color-rule)]' : 'on-dark text-porcelain'}`}>
      <nav aria-label="Main" className={`wrap flex items-center justify-between gap-4 transition-[height] duration-500 ${scrolled ? 'h-16' : 'h-20'}`}>
        <a href="#top" aria-label="MediQora home" onClick={() => setMenu(false)}>
          <Logo />
        </a>
        <ul className="hidden items-center gap-7 text-sm lg:flex">
          {NAV_LINKS.map(([href, label]) => (
            <li key={href}>
              <a href={href} className="relative py-2 after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-coral after:transition-transform after:duration-300 hover:after:scale-x-100">{label}</a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-1 sm:gap-3">
          <button type="button" onClick={() => open('login')} className="hidden min-h-11 px-3 text-sm font-semibold hover:underline sm:block">Log in</button>
          <Button tone={light ? 'solid' : 'coral'} className="!min-h-11 !px-4 whitespace-nowrap sm:!px-5" onClick={() => open('start')}>Get started</Button>
          <button type="button" className="grid h-11 w-11 place-items-center lg:hidden" aria-expanded={menu} aria-label={menu ? 'Close menu' : 'Open menu'} onClick={() => setMenu(!menu)}>
            {menu ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {menu && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-[calc(100dvh-4rem)] overflow-y-auto bg-plum lg:hidden">
            <ul className="wrap pt-4">
              {NAV_LINKS.map(([href, label], i) => (
                <motion.li key={href} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="border-b border-porcelain/15">
                  <a href={href} onClick={() => setMenu(false)} className="block py-4 font-serif text-4xl">{label}</a>
                </motion.li>
              ))}
            </ul>
            <div className="wrap py-6 sm:hidden">
              <Button tone="ghost" onClick={() => open('login')}>Log in</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
