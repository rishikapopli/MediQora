import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Logo } from '../brand/Logo'
import { Button } from '../ui/Button'
import type { PanelId } from './Panels'

const LINKS = [
  ['#capabilities', 'Platform'],
  ['#features', 'Features'],
  ['#how', 'How it works'],
  ['#record', 'Your record'],
  ['#timeline', 'Timeline'],
  ['#trust', 'Privacy'],
] as const

export function Nav({ onOpen }: { onOpen: (p: PanelId) => void }) {
  const [menu, setMenu] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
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

  return (
    <header className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${scrolled || menu ? 'bg-paper shadow-[0_1px_0_var(--color-rule)]' : ''}`}>
      <nav aria-label="Main" className="wrap flex h-[4.5rem] items-center justify-between gap-4">
        <a href="#top" aria-label="MediQora home" onClick={() => setMenu(false)}>
          <Logo />
        </a>
        <ul className="hidden items-center gap-7 text-sm lg:flex">
          {LINKS.map(([href, label]) => (
            <li key={href}>
              <a href={href} className="text-ink-soft underline-offset-8 hover:text-ink hover:underline">{label}</a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => open('signin')} className="hidden min-h-11 px-3 text-sm font-medium hover:underline sm:block">Sign in</button>
          <Button onClick={() => open('start')}>Get started</Button>
          <button type="button" className="grid h-11 w-11 place-items-center lg:hidden" aria-expanded={menu} aria-label={menu ? 'Close menu' : 'Open menu'} onClick={() => setMenu(!menu)}>
            {menu ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {menu && (
          <motion.ul initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden border-t border-rule bg-paper lg:hidden">
            {LINKS.map(([href, label]) => (
              <li key={href} className="wrap">
                <a href={href} onClick={() => setMenu(false)} className="block border-b border-rule/60 py-3.5 font-serif text-2xl">{label}</a>
              </li>
            ))}
            <li className="wrap py-3 sm:hidden">
              <button type="button" onClick={() => open('signin')} className="min-h-11 text-sm font-medium">Sign in</button>
            </li>
          </motion.ul>
        )}
      </AnimatePresence>
      <motion.div aria-hidden style={{ scaleX: progress }} className="h-px origin-left bg-teal" />
    </header>
  )
}
