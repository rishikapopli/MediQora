import type { ReactNode } from 'react'
import { Compare } from '../product/Compare'
import { Findings } from '../product/Findings'
import { Medicine } from '../product/Medicine'
import { Prepare } from '../product/Prepare'
import { Research } from '../product/Research'
import { Understand } from '../product/Understand'
import { Reveal } from '../ui/Reveal'
import { SectionHeading } from '../ui/SectionHeading'

function Chapter({ word, title, text, points, flip, wide, children }: { word: string; title: string; text: string; points: string[]; flip?: boolean; wide?: boolean; children: ReactNode }) {
  return (
    <article id={word.toLowerCase()} className="border-t border-ink/80 pt-8">
      <div className={wide ? 'grid gap-10' : `grid gap-10 lg:gap-16 ${flip ? 'lg:grid-cols-[1.5fr_1fr]' : 'lg:grid-cols-[1fr_1.5fr]'}`}>
        <Reveal className={`${wide ? 'grid gap-6 md:grid-cols-2' : 'self-start lg:sticky lg:top-28'} ${flip ? 'lg:order-2' : ''}`}>
          <div>
            <p className="font-serif text-[clamp(3rem,6vw,4.75rem)] leading-none italic">{word}.</p>
            <h3 className="mt-5 text-2xl leading-snug">{title}</h3>
          </div>
          <div className={wide ? 'md:pt-3' : 'mt-4'}>
            <p className="text-ink-soft">{text}</p>
            <ul className="mt-5 space-y-2 text-sm">
              {points.map((p) => (
                <li key={p} className="flex gap-3"><span aria-hidden className="mt-2.5 h-px w-4 shrink-0 bg-ink" />{p}</li>
              ))}
            </ul>
          </div>
        </Reveal>
        <div className="min-w-0">{children}</div>
      </div>
    </article>
  )
}

export function Capabilities() {
  return (
    <section id="capabilities" className="py-24 lg:py-32">
      <div className="wrap">
        <SectionHeading label="Four things, done carefully" title={<>Read it. Track it. Check it. <em>Ask about it.</em></>} />
        <div className="mt-20 space-y-28">
          <Chapter word="Understand" title="The report, and what it says in your language." text="Each explanation sits beside the line it explains, so you never have to take our word for what the page said." points={['Terms unpacked, and kept in your glossary', 'Uncertain wording stays uncertain', 'No guesses about causes']}>
            <Understand />
          </Chapter>
          <Chapter flip word="Compare" title="One result is a moment. Four are a direction." text="Line up the same test across reports. The arithmetic is plain calculation, not AI, and differences between labs are called out." points={['Trends with the printed range behind them', 'Changed, stable and new findings', 'Flags earlier tests you have not added', '“Up” and “down”, never “better” or “worse”']}>
            <Compare />
            <Findings />
          </Chapter>
          <Chapter word="Research" title="Look things up without falling down a hole." text="Tests, medicines and concepts, connected to where they appear in your own record, each with a source you can open." points={['Named, checkable sources', 'Linked to your reports', 'Says when it has no answer']}>
            <Research />
            <Medicine />
          </Chapter>
          <Chapter wide word="Prepare" title="Walk in with one page and the right questions." text="Turn your record into a short brief for a consultation. You choose what goes on it and you can write your own questions." points={['What changed since the last visit', 'Questions in your words', 'Copy it, or show it on your phone']}>
            <Prepare />
          </Chapter>
        </div>
      </div>
    </section>
  )
}
