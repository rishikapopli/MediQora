import { Check, ExternalLink, Plus, Search } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { api, type Medicine } from '../../api'
import type { ViewProps } from './Dashboard'
import { Title } from './parts'

function Block({ title, items, tone = 'border border-rule', children }: { title: string; items: string[]; tone?: string; children?: ReactNode }) {
  return (
    <section className={`rounded-2xl p-5 ${tone}`}>
      <h3 className="font-serif text-2xl leading-tight">{title}</h3>
      <ul className={`mt-3 space-y-1.5 leading-snug ${items.length > 1 ? 'list-disc pl-5' : ''}`}>
        {items.map((i) => <li key={i}>{i}</li>)}
      </ul>
      {children}
    </section>
  )
}

export function Medicines({ person, setPerson }: ViewProps) {
  const [query, setQuery] = useState('')
  const [chosen, setChosen] = useState('')
  const [medicines, setMedicines] = useState<Medicine[]>()
  const [error, setError] = useState('')
  useEffect(() => void api<{ medicines: Medicine[] }>('/medicines').then((d) => setMedicines(d.medicines), (e: Error) => setError(e.message)), [])
  const q = query.trim().toLowerCase()
  const found = (medicines ?? []).filter((m) => `${m.name} ${m.also ?? ''} ${m.kind} ${m.uses.join(' ')} ${m.symptoms.join(' ')}`.toLowerCase().includes(q))
  const med = found.find((m) => m.name === chosen) ?? found[0]
  const question = med && `Can you tell me about ${med.name}, and whether it matters for me?`
  const added = !!question && person.own.includes(question)

  return (
    <>
      <Title note="Uses, symptoms, precautions and side effects, before you ask about it.">Medicine research</Title>
      <p className="mb-5 rounded-2xl bg-blush px-5 py-3 text-sm"><strong>General information, not advice about your medicine or dose.</strong> Do not start, stop or change anything without your doctor or pharmacist. In an emergency in India, dial 112.</p>
      <label className="relative mb-5 block max-w-xl">
        <span className="sr-only">Search medicines</span>
        <Search size={18} aria-hidden className="absolute top-1/2 left-5 -translate-y-1/2 text-muted" />
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name, use or symptom, such as heartburn" className="min-h-14 w-full rounded-full border border-rule bg-card pr-5 pl-13 text-lg" />
      </label>

      {!medicines ? (
        <p role="status" className="rounded-3xl bg-card p-7">{error || 'Loading…'}</p>
      ) : !med ? (
        <p role="status" className="rounded-3xl bg-card p-7">“{query}” is not in this sample list of {medicines.length} medicines. Ask your pharmacist or doctor about it.</p>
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
            <div className="mt-6 grid gap-3 md:grid-cols-2">
              <Block title="Uses" items={med.uses} />
              <Block title="Symptoms it helps with" items={med.symptoms} />
              <Block title="Precautions: tell your doctor" items={med.precautions} />
              <Block title="Common side effects" items={med.common} />
              <Block title="Get medical help at once" items={med.serious} tone="bg-blush md:col-span-2">
                <p className="mt-3 text-sm font-semibold">In India, dial 112. This list is not complete.</p>
              </Block>
              <Block title="Do not mix without asking" items={med.mixing} tone="bg-oat md:col-span-2" />
              <Block title="Food and drink" items={[med.food]} />
              <Block title="Pregnancy and breastfeeding" items={[med.pregnancy]} />
            </div>
            <div className="flex flex-wrap items-center gap-4 border-t border-rule pt-5">
              <button type="button" disabled={added} onClick={() => setPerson((p) => ({ ...p, own: [...p.own, question!] }))} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-plum px-6 text-sm font-semibold text-porcelain disabled:cursor-default disabled:bg-plum-soft">
                {added ? <><Check size={16} aria-hidden /> In your questions</> : <><Plus size={16} aria-hidden /> Ask my doctor about this</>}
              </button>
              <a href={`https://www.nhs.uk/medicines/${med.slug}/`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline underline-offset-4">Read more on NHS (UK) <ExternalLink size={14} aria-hidden /></a>
            </div>
            <p className="mt-4 text-xs text-muted">Shortened from NHS (UK) information, December 2026, and not yet checked by a pharmacist. Read the leaflet with your medicine; advice in India may differ.</p>
          </article>
        </div>
      )}
    </>
  )
}
