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
  return (
    <>
      <Title note="Collect what you want to ask. Take the page with you.">Questions for your doctor</Title>
      <div className="grid items-start gap-7 lg:grid-cols-2">
        <div>
          <form onSubmit={add} className="flex gap-2">
            <label className="min-w-0 flex-1">
              <span className="sr-only">Your own question</span>
              <input value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={140} placeholder="Write your own question" className="min-h-12 w-full rounded-full border border-rule bg-card px-5" />
            </label>
            <button type="submit" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-plum px-5 text-sm font-semibold hover:bg-card"><Plus size={16} aria-hidden /> Add</button>
          </form>
        </div>
        <div>
          <div id="ticket" className="bg-card p-7 shadow-lift sm:p-9">
            <h2 className="text-4xl">Things to ask</h2>
            <p className="mt-1 text-sm text-muted">{person.name}</p>
            <ol aria-live="polite" className="mt-5 min-h-56 list-decimal space-y-3 border-t border-dashed border-plum/40 pt-5 pl-5 text-lg leading-snug">
              {person.own.map((q) => (
                <li key={q}>
                  {q}
                  <button type="button" aria-label={`Remove: ${q}`} onClick={() => setPerson((p) => ({ ...p, own: p.own.filter((x) => x !== q) }))} className="ml-2 inline-grid h-7 w-7 place-items-center rounded-full align-middle hover:bg-oat print:hidden"><X size={14} /></button>
                </li>
              ))}
              {!person.own.length && <p className="-ml-5 text-muted">Write a question, or add one from a report, and it appears here.</p>}
            </ol>
          </div>
          <button type="button" disabled={!person.own.length} onClick={() => window.print()} className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-plum px-6 text-sm font-semibold text-porcelain disabled:cursor-default disabled:opacity-50"><Printer size={17} aria-hidden /> Print this page</button>
        </div>
      </div>
    </>
  )
}
