import { Check, ExternalLink, Plus, Search } from 'lucide-react'
import { useState } from 'react'
import type { ViewProps } from './Dashboard'
import { MEDICINES } from './medicineList'
import { Title } from './parts'

export function Medicines({ person, setPerson }: ViewProps) {
  const [query, setQuery] = useState('')
  const [chosen, setChosen] = useState(MEDICINES[0].name)
  const q = query.trim().toLowerCase()
  const found = MEDICINES.filter((m) => `${m.name} ${m.also ?? ''} ${m.kind}`.toLowerCase().includes(q))
  const med = found.find((m) => m.name === chosen) ?? found[0]
  const question = med && `Can you tell me about ${med.name}, and whether it matters for me?`
  const added = !!question && person.own.includes(question)

  return (
    <>
      <Title note="Look up what a medicine is for, before you ask about it.">Medicine research</Title>
      <p className="mb-5 rounded-2xl bg-blush px-5 py-3 text-sm"><strong>General information, not advice about your medicine or dose.</strong> Do not start, stop or change anything without your doctor or pharmacist. In an emergency in India, dial 112.</p>
      <label className="relative mb-5 block max-w-xl">
        <span className="sr-only">Search medicines</span>
        <Search size={18} aria-hidden className="absolute top-1/2 left-5 -translate-y-1/2 text-muted" />
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name or use, such as iron or thyroid" className="min-h-14 w-full rounded-full border border-rule bg-card pr-5 pl-13 text-lg" />
      </label>

      {!med ? (
        <p role="status" className="rounded-3xl bg-card p-7">“{query}” is not in this sample list of {MEDICINES.length} medicines. Ask your pharmacist or doctor about it.</p>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[18rem_1fr]">
          <ul className="flex gap-2 overflow-x-auto pb-2 lg:block lg:space-y-1 lg:overflow-visible lg:rounded-3xl lg:bg-card lg:p-3">
            {found.map((m) => (
              <li key={m.name} className="shrink-0">
                <button type="button" aria-pressed={m === med} onClick={() => setChosen(m.name)} className={`min-h-12 w-full rounded-2xl px-4 py-2 text-left max-lg:border max-lg:border-rule ${m === med ? 'bg-plum text-porcelain' : 'hover:bg-oat max-lg:bg-card'}`}>
                  <span className="block font-semibold whitespace-nowrap">{m.name}</span>
                  <span className={`block text-xs whitespace-nowrap ${m === med ? 'text-lavender' : 'text-muted'}`}>{m.kind}</span>
                </button>
              </li>
            ))}
          </ul>
          <article aria-live="polite" className="rounded-3xl bg-card p-6 shadow-lift sm:p-8">
            <p className="eyebrow">{med.kind}</p>
            <h2 className="mt-1 text-5xl">{med.name}</h2>
            {med.also && <p className="mt-1 text-sm text-muted">Also called {med.also}</p>}
            <dl className="mt-5">
              {[['What it is for', med.use], ['What you might notice', med.notice], ['Tell your doctor', med.tell]].map(([k, v]) => (
                <div key={k} className="grid gap-1 border-t border-rule py-4 sm:grid-cols-[12rem_1fr] sm:gap-5">
                  <dt className="font-serif text-2xl">{k}</dt>
                  <dd className="leading-relaxed">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap items-center gap-4 border-t border-rule pt-5">
              <button type="button" disabled={added} onClick={() => setPerson((p) => ({ ...p, own: [...p.own, question!] }))} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-plum px-6 text-sm font-semibold text-porcelain disabled:cursor-default disabled:bg-plum-soft">
                {added ? <><Check size={16} aria-hidden /> In your questions</> : <><Plus size={16} aria-hidden /> Ask my doctor about this</>}
              </button>
              <a href={`https://www.nhs.uk/medicines/${med.slug}/`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline underline-offset-4">Read more on NHS (UK) <ExternalLink size={14} aria-hidden /></a>
            </div>
            <p className="mt-4 text-xs text-muted">Short sample summary, not yet checked by a pharmacist. Brand names and advice in India may differ from the NHS page.</p>
          </article>
        </div>
      )}
    </>
  )
}
