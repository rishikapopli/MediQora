import { Printer } from 'lucide-react'
import { useState } from 'react'
import { Doctor } from '../art/People'
import { RoomHead } from './RoomHead'

const QUESTIONS = [
  'My ferritin has fallen across four reports. Does that matter for me?',
  'My vitamin D was below range earlier. Should it be checked again?',
  'I have been more tired than usual. Could we talk about why?',
  'When would you like me to repeat these tests?',
]

export function Visit() {
  const [picked, setPicked] = useState<number[]>([0, 2])
  const toggle = (i: number) => setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i].sort()))
  return (
    <section id="visit" className="bg-card py-24 lg:py-32">
      <div className="wrap">
        <RoomHead no="Room 5" room="Your visit" title={<>Take the guide <em>with you.</em></>}>
          Choose what you want to ask. MediQora puts it on one page you can hand across the desk, so the appointment starts where you need it to.
        </RoomHead>

        <div className="mt-16 grid gap-12 lg:grid-cols-2">
          <fieldset className="space-y-3">
            <legend className="eyebrow mb-4 !text-plum">Suggested from your sample record</legend>
            {QUESTIONS.map((q, i) => (
              <label key={q} className="flex cursor-pointer items-start gap-4 rounded-xl border border-rule p-4 has-checked:bg-blush">
                <input type="checkbox" checked={picked.includes(i)} onChange={() => toggle(i)} className="mt-1.5 h-5 w-5 shrink-0 accent-plum" />
                <span className="font-serif text-2xl leading-snug">{q}</span>
              </label>
            ))}
            <Doctor className="mx-auto hidden w-64 pt-6 lg:block" />
          </fieldset>

          <div>
            <div id="ticket" className="ticket border border-rule bg-porcelain p-7 shadow-lift sm:p-10">
              <p className="eyebrow">MediQora · Visit guide · Sample</p>
              <p className="mt-3 font-serif text-4xl">Questions for my doctor</p>
              <div aria-live="polite" className="mt-6 min-h-56 border-y border-dashed border-plum/40 py-5">
                {picked.length ? (
                  <ol className="list-decimal space-y-3 pl-5 text-lg leading-snug">{picked.map((i) => <li key={i}>{QUESTIONS[i]}</li>)}</ol>
                ) : (
                  <p className="text-muted">Tick a question and it appears here.</p>
                )}
              </div>
              <p className="mt-5 text-sm text-soft">Results to show: ferritin 18 ng/mL, vitamin D 34 ng/mL, HbA1c 5.4% (Nov 2026).</p>
            </div>
            <button type="button" disabled={!picked.length} onClick={() => window.print()} className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-plum px-6 text-sm font-semibold text-porcelain hover:bg-plum-soft disabled:cursor-default disabled:opacity-50">
              <Printer size={17} /> Print this guide
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
