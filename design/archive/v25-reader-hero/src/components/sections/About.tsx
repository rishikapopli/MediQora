import { ArrowRight } from 'lucide-react'
import { FullLogo } from '../brand/Logo'
import { Reader } from '../hero/Reader'
import { LINKS } from './Nav'
import type { PanelId } from './Panels'

const chip = 'rounded-xl bg-card px-4 py-2 text-sm font-semibold shadow-lift'
const PROMISES = [
  ['It explains.', 'It does not diagnose or prescribe.', <span key="a" className={`${chip} rounded-bl-none`}>Ask your doctor what this means</span>],
  ['It shows its source.', 'Every explanation sits beside the line it came from.', <span key="b" className={chip}>Vitamin D 18 <span className="text-coral-deep">●──●</span> plain words</span>],
  ['It says when it is unsure.', 'A smudged word is a question, not a guess.', <span key="c" className={chip}>Ferritin <span className="rounded border-2 border-dashed border-emph px-1.5">22?</span> please check</span>],
] as const
const LEGAL: [string, PanelId][] = [['Privacy', 'privacy'], ['Terms', 'terms'], ['Medical disclaimer', 'medical']]

export function About() {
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
            <Reader viewBox="335 90 200 200" className="h-full w-full" />
          </span>
          <p className="mt-8 font-serif text-[clamp(2.4rem,5vw,4rem)] leading-tight">Your health.<br /><em>Better understood.</em></p>
          <a href="#/start" className="group mt-8 inline-flex min-h-13 items-center gap-3 rounded-full bg-plum px-8 text-sm font-semibold text-porcelain hover:bg-plum-soft">Get started <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" /></a>
        </div>
      </div>
    </section>
  )
}

export function Footer({ onOpen }: { onOpen: (p: PanelId) => void }) {
  const link = 'inline-flex min-h-9 items-center underline-offset-4 hover:underline'
  return (
    <footer className="on-dark bg-plum pt-16 pb-8 text-porcelain">
      <div className="wrap">
        <div className="flex flex-wrap items-center justify-between gap-6 border-b border-porcelain/15 pb-10">
          <p className="max-w-xl font-serif text-[clamp(2rem,4vw,3.2rem)] leading-tight">Bring your next report. <em className="text-coral">Leave with questions.</em></p>
          <a href="#/start" className="inline-flex min-h-13 items-center rounded-full bg-coral px-8 text-sm font-semibold text-plum-deep transition-colors hover:bg-blush">Get started</a>
        </div>
        <div className="grid gap-10 py-10 md:grid-cols-[2fr_1fr_1fr]">
          <div><FullLogo className="h-32 w-auto" /><p className="mt-4 font-serif text-2xl italic">Your health. Better understood.</p></div>
          <nav aria-label="Sections">
            <ul className="text-sm">{LINKS.map((l) => <li key={l.href}><a href={l.href} className={link}>{l.label}</a></li>)}</ul>
          </nav>
          <nav aria-label="Legal">
            <ul className="text-sm">{LEGAL.map(([l, id]) => <li key={id}><button type="button" onClick={() => onOpen(id)} className={link}>{l}</button></li>)}</ul>
          </nav>
        </div>
        <p className="border-t border-porcelain/15 pt-6 text-xs text-lavender">© 2026 MediQora. Early preview. MediQora explains health information; it does not diagnose. In an emergency, dial 112. Everyone shown is made up.</p>
      </div>
    </footer>
  )
}
