/* Checks medicines and supplements against each other's official labels. */
import { Plus, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { api, type Check } from '../../api'
import { Out } from './lib'
import { Title } from './parts'

const STATUS = {
  known: ['Warned about together', 'bg-blush'],
  potential: ['Possible clash: ask first', 'bg-oat'],
  insufficient: ['Not enough evidence', 'bg-card'],
  none_found: ['No warning found in these labels', 'bg-card'],
} as const

export function Interactions() {
  const [names, setNames] = useState(['', ''])
  const [conditions, setConditions] = useState('')
  const [result, setResult] = useState<Check>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const run = async (list: string[]) => {
    const medicines = list.map((n) => n.trim()).filter(Boolean)
    if (!medicines.length) return setError('Enter at least one medicine.')
    setBusy(true)
    setError('')
    setResult(undefined)
    try {
      setResult(await api<Check>('/interactions', 'POST', { medicines, conditions: conditions.split(',').map((c) => c.trim()).filter(Boolean) }))
    } catch (problem) {
      setError((problem as Error).message)
    } finally {
      setBusy(false)
    }
  }
  const replace = (from: string, to: string) => {
    const next = names.map((n) => (n.trim().toLowerCase() === from.toLowerCase() ? to : n))
    setNames(next)
    void run(next)
  }

  return (
    <>
      <Title note="Some medicines should not be taken together. Check yours here.">Check medicines together</Title>
      <ol className="mb-5 grid max-w-3xl gap-3 text-sm sm:grid-cols-3">
        {[['1. Type your medicines', 'Two or more you take, including vitamins or supplements. Use the name on the strip’s “IP” line, not the brand.'], ['2. Press Check', 'MediQora reads each one’s official US label and looks for a mention of the other.'], ['3. Show your doctor', 'A warning is a reason to ask, not to stop. No warning does not prove it is safe.']].map(([head, text]) => (
          <li key={head} className="rounded-2xl bg-lavender p-4"><strong className="block">{head}</strong>{text}</li>
        ))}
      </ol>
      <form className="mb-5 max-w-2xl rounded-3xl bg-card p-6" onSubmit={(e: FormEvent) => (e.preventDefault(), void run(names))}>
        {names.map((value, i) => (
          <div key={i} className="mb-2 flex gap-2">
            <input aria-label={`Medicine or supplement ${i + 1}`} value={value} onChange={(e) => setNames(names.map((n, j) => (j === i ? e.target.value : n)))} placeholder={`Medicine ${i + 1}`} className="min-h-12 w-full rounded-full border border-rule bg-porcelain px-5" />
            {names.length > 1 && <button type="button" aria-label={`Remove medicine ${i + 1}`} onClick={() => setNames(names.filter((_, j) => j !== i))} className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-rule"><X size={16} /></button>}
          </div>
        ))}
        {names.length < 8 && <button type="button" onClick={() => setNames([...names, ''])} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline underline-offset-4"><Plus size={15} aria-hidden /> Add another</button>}
        <button type="button" disabled={busy} onClick={() => (setNames(['warfarin', 'aspirin']), void run(['warfarin', 'aspirin']))} className="ml-4 min-h-11 text-sm font-semibold underline underline-offset-4">Try an example: warfarin and aspirin</button>
        <label className="mt-3 block text-sm">
          <span className="font-semibold">Health conditions (optional, separated by commas)</span>
          <input value={conditions} onChange={(e) => setConditions(e.target.value)} placeholder="kidney, asthma" className="mt-1 min-h-12 w-full rounded-full border border-rule bg-porcelain px-5" />
        </label>
        <button type="submit" disabled={busy} className="mt-4 min-h-12 rounded-full bg-plum px-6 text-sm font-semibold text-porcelain disabled:opacity-60">{busy ? 'Reading labels…' : 'Check'}</button>
        <p role="alert" className="mt-2 text-sm font-semibold text-emph">{error}</p>
      </form>

      {result && (
        <div className="space-y-4" aria-live="polite">
          <p className="rounded-2xl bg-plum px-5 py-4 text-porcelain">{result.note}</p>
          {result.unidentified.map((u) => (
            <p key={u.name} role="alert" className="rounded-2xl bg-blush px-5 py-3">
              <strong>“{u.name}” was not recognised, so it was not checked.</strong>
              {u.suggestions.length > 0 && <> Did you mean {u.suggestions.map((s) => <button key={s} type="button" onClick={() => replace(u.name, s)} className="mx-1 font-semibold underline">{s}</button>)}?</>}
            </p>
          ))}
          <p className="text-sm">Checked as: {result.identified.map((i) => `${i.asked} → ${i.ingredients.join(' + ')}${i.has_label ? '' : ' (no US label found)'}`).join('; ')}</p>
          {result.pairs.map((p) => (
            <article key={p.between.join('+')} className={`rounded-3xl p-6 ${STATUS[p.status][1]}`}>
              <p className="eyebrow">{STATUS[p.status][0]}</p>
              <h2 className="text-3xl">{p.between.join(' and ')}</h2>
              <p className="mt-1">{p.explanation}</p>
              {p.same_ingredient.length > 0 && <p className="font-semibold">Both contain {p.same_ingredient.join(', ')}. Ask a pharmacist about taking them together.</p>}
              {p.evidence.map((e, i) => (
                <blockquote key={i} className="mt-3 border-l-4 border-plum/30 pl-4">
                  <p className="text-xs font-semibold text-muted">Label for {e.label_of}, {e.section}</p>
                  <p lang="en">{e.quote}</p>
                </blockquote>
              ))}
              {p.sources.map((s) => <p key={s.url}><Out href={s.url}>{s.title}</Out></p>)}
            </article>
          ))}
          {result.notes.map((n) => (
            <article key={n.medicine} className="rounded-3xl bg-card p-6">
              <h2 className="text-2xl">{n.medicine}: food, drink and your conditions</h2>
              {[...n.food, ...n.conditions].map((e, i) => <p key={i} className="mt-2 border-t border-rule pt-2"><span className="text-xs font-semibold text-muted">{'condition' in e ? `About “${e.condition as string}” · ` : 'Food or drink · '}{e.section}</span><br />{e.quote}</p>)}
              {!n.food.length && !n.conditions.length && <p className="mt-2">Nothing about food, drink or your listed conditions was found in this label. That does not mean there is nothing to watch.</p>}
              <Out href={n.source.url}>{n.source.title}</Out>
            </article>
          ))}
          <p className="rounded-2xl bg-card p-5">Next step: show your full list of medicines and supplements to your pharmacist or doctor. Do not stop a prescribed medicine on your own.</p>
        </div>
      )}
    </>
  )
}
