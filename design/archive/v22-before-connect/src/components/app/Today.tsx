import { ArrowRight } from 'lucide-react'
import { Guide } from '../character/Guide'
import { HISTORY } from '../sections/sample'
import type { ViewProps } from './Dashboard'
import { isLow, TESTS } from './data'
import { AddReport } from './parts'

const more = 'group mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline decoration-plum/30 decoration-2 underline-offset-8 hover:decoration-plum'

export function Today({ person }: ViewProps) {
  const low = TESTS.filter((t) => isLow(t, 3))
  const count = person.picked.length + person.own.length
  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-3xl bg-lavender p-6 sm:p-8">
        <div className="relative z-10 max-w-md">
          <h1 className="text-[clamp(2.4rem,4.4vw,3.8rem)] leading-none">Hello, {person.name}.</h1>
          <p className="mt-3 text-lg leading-snug">You see your doctor on <strong>Tuesday, 17 December</strong>. You have {count} {count === 1 ? 'question' : 'questions'} ready.</p>
          <div className="mt-5"><AddReport /></div>
        </div>
        <Guide pose="listen" viewBox="60 20 270 270" overflow="hidden" className="absolute right-4 bottom-0 hidden h-[105%] sm:block" aria-hidden />
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
        <section className="rounded-3xl bg-card p-6 sm:p-7">
          <p className="eyebrow">Newest report · 14 November</p>
          <h2 className="mt-2 text-3xl">{low.length === 1 ? 'One result is below your lab’s range.' : `${low.length} results are below your lab’s range.`}</h2>
          <ul className="mt-4">
            {TESTS.map((t) => (
              <li key={t.name} className={`flex items-baseline justify-between gap-3 border-t border-rule px-2 py-3 ${isLow(t, 3) ? 'bg-blush font-semibold' : ''}`}>
                <span>{t.name}</span>
                <span className="tnum ml-auto whitespace-nowrap">{t.values[3]} <span className="text-sm text-muted">{t.unit}</span></span>
                <span className="w-24 text-right text-sm">{isLow(t, 3) ? 'below range' : 'in range'}</span>
              </li>
            ))}
          </ul>
          <a href="#/app/reports" className={more}>Read it in plain words <ArrowRight size={16} /></a>
        </section>

        <div className="space-y-5">
          <section className="on-dark rounded-3xl bg-plum p-6 text-porcelain sm:p-7">
            <p className="eyebrow !text-lavender">Vitamin D since March</p>
            <ol className="mt-4 flex h-28 items-end gap-3">
              {HISTORY.map((h, i) => (
                <li key={h.month} className="flex flex-1 flex-col items-center gap-1">
                  <span className="tnum text-sm">{h.value}</span>
                  <span className={`w-full rounded-t ${i === 3 ? 'bg-coral' : 'bg-lavender'}`} style={{ height: `${h.value * 1.9}px` }} />
                  <span className="text-xs text-lavender">{h.month}</span>
                </li>
              ))}
            </ol>
            <a href="#/app/trends" className={more}>Compare reports <ArrowRight size={16} /></a>
          </section>
          <section className="rounded-3xl bg-[#f6d8c9] p-6 sm:p-7">
            <p className="eyebrow !text-plum">For Tuesday</p>
            <p className="mt-2 font-serif text-2xl leading-snug">Should we check my vitamin D again, and when?</p>
            <a href="#/app/questions" className={more}>Get your questions ready <ArrowRight size={16} /></a>
          </section>
        </div>
      </div>
    </div>
  )
}
