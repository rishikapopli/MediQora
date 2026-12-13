import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Logo } from '../brand/Logo'

export const ROOMS = [
  ['#intake', '1', 'Intake'],
  ['#reading', '2', 'Reading room'],
  ['#gallery', '3', 'Long gallery'],
  ['#medicines', '4', 'Apothecary'],
  ['#visit', '5', 'Your visit'],
  ['#cloakroom', '6', 'Cloakroom'],
] as const

export function Nav() {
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

  return (
    <header className={`on-dark fixed inset-x-0 top-0 z-40 text-porcelain transition-colors duration-300 ${scrolled || menu ? 'bg-plum shadow-[0_1px_0_rgb(247_240_232/0.15)]' : ''}`}>
      <nav aria-label="Floor plan" className="wrap flex h-18 items-center justify-between gap-4">
        <a href="#top" aria-label="MediQora home" onClick={() => setMenu(false)}><Logo /></a>
        <ol className="hidden items-center gap-4 text-sm lg:flex xl:gap-6">
          {ROOMS.map(([href, no, label]) => (
            <li key={href}><a href={href} className="group flex items-center gap-2 py-2"><span className="grid h-5 w-5 place-items-center rounded-full border border-porcelain/40 text-[0.65rem] group-hover:border-coral group-hover:bg-coral group-hover:text-plum-deep">{no}</span>{label}</a></li>
          ))}
        </ol>
        <div className="flex items-center gap-2">
          <a href="#intake" onClick={() => setMenu(false)} className="inline-flex min-h-11 items-center rounded-full bg-coral px-5 text-sm font-semibold whitespace-nowrap text-plum-deep hover:bg-blush">Step inside</a>
          <button type="button" className="grid h-11 w-11 place-items-center lg:hidden" aria-expanded={menu} aria-label={menu ? 'Close floor plan' : 'Open floor plan'} onClick={() => setMenu(!menu)}>
            {menu ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>
      {menu && (
        <ol className="wrap pb-5 lg:hidden">
          {ROOMS.map(([href, no, label]) => (
            <li key={href} className="border-t border-porcelain/15"><a href={href} onClick={() => setMenu(false)} className="flex items-baseline gap-4 py-3 font-serif text-3xl"><span className="text-base text-coral">{no}</span>{label}</a></li>
          ))}
        </ol>
      )}
    </header>
  )
}
