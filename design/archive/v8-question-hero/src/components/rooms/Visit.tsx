import { Printer } from 'lucide-react'
import { useState } from 'react'
import { RoomHead } from './RoomHead'

const QUESTIONS = ['What could be behind the afternoon headaches?', 'Is my sleep something we should still talk about?', 'Is there anything I should change day to day?', 'When would you like to see me again?']

export function Visit() {
  const [picked, setPicked] = useState<number[]>([0, 3])
  const toggle = (i: number) => setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i].sort()))
  return (
    <section id="visit" className="bg-moss py-24 lg:py-32">
      <div className="wrap">
        <RoomHead no="4" title={<>Walk in <em>ready.</em></>}>Choose what you want to ask, and take it with you on one page.</RoomHead>
        <div className="mt-14 grid gap-10 lg:grid-cols-2">
          <fieldset className="space-y-3">
            <legend className="eyebrow mb-4 !text-plum">Ideas from your sample story</legend>
            {QUESTIONS.map((q, i) => (
              <label key={q} className="flex cursor-pointer items-start gap-4 rounded-2xl bg-porcelain/60 p-4 has-checked:bg-porcelain">
                <input type="checkbox" checked={picked.includes(i)} onChange={() => toggle(i)} className="mt-1.5 h-5 w-5 shrink-0 accent-plum" />
                <span className="font-serif text-2xl leading-snug">{q}</span>
              </label>
            ))}
          </fieldset>
          <div>
            <div id="ticket" className="rounded-3xl bg-card p-7 shadow-lift sm:p-10">
              <p className="font-serif text-4xl">Things to ask</p>
              <div aria-live="polite" className="mt-6 min-h-56 border-t border-dashed border-plum/40 pt-5">
                {picked.length ? <ol className="list-decimal space-y-3 pl-5 text-lg leading-snug">{picked.map((i) => <li key={i}>{QUESTIONS[i]}</li>)}</ol> : <p className="text-muted">Tick a question and it appears here.</p>}
              </div>
            </div>
            <button type="button" disabled={!picked.length} onClick={() => window.print()} className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-plum px-6 text-sm font-semibold text-porcelain hover:bg-plum-soft disabled:cursor-default disabled:opacity-50"><Printer size={17} /> Print this page</button>
          </div>
        </div>
      </div>
    </section>
  )
}
