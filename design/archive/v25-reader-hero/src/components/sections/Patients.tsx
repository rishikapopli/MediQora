import { Printer } from 'lucide-react'
import { useState } from 'react'

const QUESTIONS = ['Should we check my vitamin D again, and when?', 'Could anything in my routine explain the drop?', 'Do my other results need a second look?', 'Is there anything I should change day to day?']

export function Patients() {
  const [picked, setPicked] = useState<number[]>([0, 1])
  const toggle = (i: number) => setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i].sort()))
  return (
    <section id="patients" className="bg-[#f6d8c9] py-16 lg:py-24">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-8">
        <div>
        <p className="eyebrow !text-plum">For patients</p>
        <h2 className="mt-4 max-w-3xl text-[clamp(2.8rem,6vw,5.2rem)] leading-[0.96] tracking-[-0.02em]">The question you forget <em>on the way home.</em></h2>
        </div>
        <div className="flex items-center gap-4 rounded-3xl bg-plum p-4 pr-7 text-porcelain shadow-lift">
          <span aria-hidden className="grid h-24 w-24 shrink-0 place-content-center rounded-2xl bg-lavender text-center text-plum">
            <span className="text-xs font-semibold tracking-[0.2em]">DEC</span>
            <span className="font-serif text-5xl leading-none">17</span>
          </span>
          <p>
            <span className="eyebrow !text-coral">Next visit · sample</span>
            <span className="block font-serif text-3xl">Tuesday, 17 December</span>
            <span className="text-sm text-lavender">Take: the last four reports and this page</span>
          </p>
        </div>
        </div>
        <div className="mt-10 grid gap-12 lg:grid-cols-[1.1fr_1fr]">
          <fieldset>
            <legend className="mb-5 max-w-md text-lg text-soft">Tick what you want to ask. It goes on one page you can take with you.</legend>
            {QUESTIONS.map((q, i) => (
              <label key={q} className="flex cursor-pointer items-start gap-4 border-t border-plum/20 py-5 last:border-b">
                <input type="checkbox" checked={picked.includes(i)} onChange={() => toggle(i)} className="mt-2 h-5 w-5 shrink-0 accent-plum" />
                <span className="font-serif text-2xl leading-snug sm:text-3xl">{q}</span>
              </label>
            ))}
          </fieldset>
          <div>
            <div id="ticket" className="rotate-1 bg-card p-7 shadow-lift print:rotate-0 sm:p-10">
              <p className="font-serif text-4xl">Things to ask</p>
              <p className="mt-1 text-sm text-muted">Blood test, 14 November · sample</p>
              <div aria-live="polite" className="mt-5 min-h-56 border-t border-dashed border-plum/40 pt-5">
                {picked.length ? <ol className="list-decimal space-y-4 pl-5 text-lg leading-snug">{picked.map((i) => <li key={i}>{QUESTIONS[i]}</li>)}</ol> : <p className="text-muted">Tick a question and it appears here.</p>}
              </div>
            </div>
            <button type="button" disabled={!picked.length} onClick={() => window.print()} className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-plum px-6 text-sm font-semibold text-porcelain hover:bg-plum-soft disabled:cursor-default disabled:opacity-50"><Printer size={17} /> Print this page</button>
          </div>
        </div>
      </div>
    </section>
  )
}
