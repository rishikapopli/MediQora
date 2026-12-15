/* The person's own list of questions for the doctor, ready to print. */
import { Plus, Printer, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import type { ViewProps } from './Dashboard'
import { Title } from './parts'

export function Questions({ person, setPerson }: ViewProps) {
  const [draft, setDraft] = useState('')
  const add = (e: FormEvent) => {
    e.preventDefault()
    const q = draft.trim()
    if (!q || person.own.includes(q)) return
    setPerson((p) => ({ ...p, own: [...p.own, q] }))
    setDraft('')
  }
  const remove = (q: string) => setPerson((p) => ({ ...p, own: p.own.filter((x) => x !== q) }))
  return (
    <>
      <Title note="Collect what you want to ask. Take the page with you.">Questions for your doctor</Title>
      <div className="mx-auto max-w-3xl">
        <form onSubmit={add} className="flex gap-2 print:hidden">
          <label className="min-w-0 flex-1">
            <span className="sr-only">Your own question</span>
            <input value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={140} placeholder="Write your own question" className="min-h-12 w-full rounded-full border border-rule bg-card px-5" />
          </label>
          <button type="submit" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-plum px-5 text-sm font-semibold hover:bg-card"><Plus size={16} aria-hidden /> Add</button>
        </form>
        <p className="mt-2 text-sm text-muted print:hidden">You can also add questions from any report: open it and choose “Add to my questions”.</p>
        <div id="ticket" className="mt-5 bg-card p-6 shadow-lift sm:p-9">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-dashed border-plum/40 pb-4">
            <h2 className="text-4xl">Things to ask</h2>
            <p className="text-sm text-muted">{person.name} · {person.own.length} {person.own.length === 1 ? 'question' : 'questions'}</p>
          </div>
          {person.own.length ? (
            <ol aria-live="polite" className="mt-5 space-y-3 text-lg leading-snug">
              {person.own.map((q, i) => (
                <li key={q} className="flex items-start gap-3 rounded-2xl bg-lavender/40 p-3 print:bg-transparent">
                  <span className="tnum mt-0.5 w-6 shrink-0 text-right font-serif text-2xl text-plum">{i + 1}</span>
                  <span className="min-w-0 flex-1 break-words">{q}</span>
                  <button type="button" aria-label={`Remove: ${q}`} onClick={() => remove(q)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-card print:hidden"><X size={16} aria-hidden /></button>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-6 text-muted">Write a question above, or add one from a report, and it appears here.</p>
          )}
        </div>
        <button type="button" disabled={!person.own.length} onClick={() => window.print()} className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-plum px-6 text-sm font-semibold text-porcelain disabled:opacity-50 print:hidden"><Printer size={16} aria-hidden /> Print this page</button>
      </div>
    </>
  )
}
