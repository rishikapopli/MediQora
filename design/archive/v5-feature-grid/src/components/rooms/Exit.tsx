import { ArrowUp } from 'lucide-react'
import { FullLogo } from '../brand/Logo'
import { ROOMS } from './Nav'
import type { PanelId } from './Panels'

const LEGAL: [string, PanelId][] = [['Privacy', 'privacy'], ['Terms', 'terms'], ['Medical disclaimer', 'medical']]

export function Exit({ onOpen }: { onOpen: (p: PanelId) => void }) {
  return (
    <>
      <section id="exit" className="paper bg-coral py-24 text-center text-plum-deep lg:py-36">
        <div className="wrap">
          <p className="plate border-plum-deep/40">Way out</p>
          <h2 className="mt-8 text-[clamp(3rem,8vw,7rem)] leading-[0.94] tracking-[-0.02em]">A collection only<br className="hidden sm:block" /> <em>you</em> can fill.</h2>
          <p className="mx-auto mt-8 max-w-lg text-lg">MediQora is not open yet. It is being built first for people in India, one visitor at a time, to explain health information. It does not diagnose or prescribe.</p>
          <a href="#top" className="mt-10 inline-flex min-h-12 items-center gap-2 rounded-full bg-plum-deep px-7 text-sm font-semibold text-porcelain hover:bg-plum">Back to the entrance <ArrowUp size={16} /></a>
        </div>
      </section>
      <footer className="on-dark bg-plum py-16 text-porcelain">
        <div className="wrap grid gap-10 md:grid-cols-[2fr_1fr_1fr]">
          <div><FullLogo className="h-36 w-auto" /><p className="mt-4 font-serif text-2xl italic">Medical information, made human.</p></div>
          <nav aria-label="Rooms">
            <p className="eyebrow mb-3 !text-lavender">Floor plan</p>
            <ul className="text-sm">{ROOMS.map(([h, n, l]) => <li key={h}><a href={h} className="inline-flex min-h-9 items-center underline-offset-4 hover:underline">{n}. {l}</a></li>)}</ul>
          </nav>
          <nav aria-label="Legal">
            <p className="eyebrow mb-3 !text-lavender">Small print</p>
            <ul className="text-sm">{LEGAL.map(([l, id]) => <li key={id}><button type="button" onClick={() => onOpen(id)} className="inline-flex min-h-9 items-center underline-offset-4 hover:underline">{l}</button></li>)}</ul>
          </nav>
          <p className="border-t border-porcelain/15 pt-6 text-xs text-lavender md:col-span-3">© 2026 MediQora. Early preview. Every person, lab and result shown is fictional.</p>
        </div>
      </footer>
    </>
  )
}
