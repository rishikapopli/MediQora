import { ArrowRight } from 'lucide-react'
import { FullLogo } from '../brand/Logo'
import { Guide } from '../character/Guide'
import { LINKS } from './Nav'
import type { PanelId } from './Panels'

const chip = 'rounded-xl bg-card px-4 py-2 text-sm font-semibold shadow-lift'
const PROMISES = [
  ['It explains.', 'It does not diagnose or prescribe.', <span key="a" className={`${chip} rounded-bl-none`}>Ask your doctor what this means</span>],
  ['It shows its source.', 'Every explanation sits beside the line it came from.', <span key="b" className={chip}>Vitamin D 18 <span className="text-coral-deep">●──●</span> plain words</span>],
  ['It says when it is unsure.', 'A smudged word is a question, not a guess.', <span key="c" className={chip}>Ferritin <span className="rounded border-2 border-dashed border-emph px-1.5">22?</span> please check</span>],
] as const
const LEGAL: [string, PanelId][] = [['Privacy', 'privacy'], ['Terms', 'terms'], ['Medical disclaimer', 'medical']]

export function About({ onOpen }: { onOpen: (p: PanelId) => void }) {
  return (
    <section id="about" className="hero-wall py-16 lg:py-24">
      <div className="wrap">
        <h2 className="max-w-3xl text-[clamp(2.8rem,6vw,5.2rem)] leading-[0.96] tracking-[-0.02em]">What we are <em className="text-emph">building it to do.</em></h2>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-soft">MediQora is an early project, being built first for people in India, to help you understand your own medical reports.</p>
        <ul className="mt-10">
          {PROMISES.map(([title, body, sample]) => (
            <li key={title} className="grid gap-3 border-t border-plum/25 py-6 md:grid-cols-[1.1fr_1fr] md:items-center lg:grid-cols-[1.1fr_1fr_auto]">
              <span className="font-serif text-4xl sm:text-5xl">{title}</span>
              <span className="text-lg text-soft">{body}</span>
              <span className="justify-self-start md:col-start-2 lg:col-start-auto lg:justify-self-end">{sample}</span>
            </li>
          ))}
        </ul>

        <div className="mt-16 flex flex-col items-center text-center">
          <span className="block h-36 w-36 overflow-hidden rounded-full border-4 border-card bg-lavender shadow-lift">
            <Guide pose="listen" viewBox="92 24 200 200" overflow="hidden" className="h-full w-full" aria-hidden />
          </span>
          <p className="mt-8 font-serif text-[clamp(2.4rem,5vw,4rem)] leading-tight">Your health.<br /><em>Better understood.</em></p>
          <button type="button" onClick={() => onOpen('start')} className="group mt-8 inline-flex min-h-13 items-center gap-3 rounded-full bg-plum px-8 text-sm font-semibold text-porcelain hover:bg-plum-soft">Get started <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" /></button>
        </div>
      </div>
    </section>
  )
}

export function Footer({ onOpen }: { onOpen: (p: PanelId) => void }) {
  return (
    <footer className="on-dark bg-plum py-16 text-porcelain">
      <div className="wrap grid gap-10 md:grid-cols-[2fr_1fr_1fr]">
        <div><FullLogo className="h-36 w-auto" /><p className="mt-4 font-serif text-2xl italic">Your health. Better understood.</p></div>
        <nav aria-label="Sections">
          <ul className="text-sm">{LINKS.map((l) => <li key={l.href}><a href={l.href} className="inline-flex min-h-9 items-center underline-offset-4 hover:underline">{l.label}</a></li>)}</ul>
        </nav>
        <nav aria-label="Legal">
          <ul className="text-sm">{LEGAL.map(([l, id]) => <li key={id}><button type="button" onClick={() => onOpen(id)} className="inline-flex min-h-9 items-center underline-offset-4 hover:underline">{l}</button></li>)}</ul>
        </nav>
        <p className="border-t border-porcelain/15 pt-6 text-xs text-lavender md:col-span-3">© 2026 MediQora. Early preview. Everyone and everything shown is made up.</p>
      </div>
    </footer>
  )
}
