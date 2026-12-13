import { Check, Copy, Maximize2, Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { PERSON, QUESTIONS, latest, position, rangeText } from '../../data/sample'
import { records } from '../../services/records'
import { Button } from '../ui/Button'
import { Dialog } from '../ui/Dialog'

export function Prepare() {
  const [all, setAll] = useState(QUESTIONS)
  const [chosen, setChosen] = useState<string[]>(QUESTIONS.slice(0, 3))
  const [draft, setDraft] = useState('')
  const [status, setStatus] = useState('')
  const [room, setRoom] = useState(false)
  const [asked, setAsked] = useState<string[]>([])
  const outside = records.listResults().filter((r) => position(r, latest(r)) !== 'within')
  const picked = all.filter((q) => chosen.includes(q))

  const toggle = (q: string) => {
    setStatus('')
    setChosen((c) => (c.includes(q) ? c.filter((x) => x !== q) : [...c, q]))
  }

  function add(e: FormEvent) {
    e.preventDefault()
    const q = draft.trim()
    if (!q || all.includes(q)) return
    setAll([...all, q])
    setChosen([...chosen, q])
    setDraft('')
    setStatus('')
  }

  async function copy() {
    const text = [
      `Visit brief (sample): ${PERSON.name}, ${PERSON.age}`,
      '',
      'Outside the printed range:',
      ...outside.map((r) => `- ${r.name}: ${latest(r)} ${r.unit} (range ${rangeText(r)})`),
      '',
      'My questions:',
      ...picked.map((q, i) => `${i + 1}. ${q}`),
    ].join('\n')
    try {
      await navigator.clipboard.writeText(text)
      setStatus('Copied to your clipboard.')
    } catch {
      setStatus('Your browser blocked copying. Select the brief and copy it.')
    }
  }

  return (
    <div className="grid gap-5 md:grid-cols-[1fr_1.05fr]">
      <div className="rounded-2xl border border-rule bg-card/60 p-5">
        <p className="eyebrow mb-3">Choose what to ask</p>
        <ul className="space-y-1">
          {all.map((q) => (
            <li key={q}>
              <label className="flex cursor-pointer gap-3 rounded-lg p-2.5 text-sm hover:bg-card">
                <input type="checkbox" checked={chosen.includes(q)} onChange={() => toggle(q)} className="mt-0.5 h-4 w-4 shrink-0 accent-plum" />
                {q}
              </label>
            </li>
          ))}
        </ul>
        <form onSubmit={add} className="mt-3 flex gap-2">
          <label className="sr-only" htmlFor="own-question">Add your own question</label>
          <input id="own-question" value={draft} maxLength={160} onChange={(e) => setDraft(e.target.value)} placeholder="Add your own question" className="min-h-11 w-full min-w-0 rounded-full border border-rule bg-card px-4 text-sm" />
          <Button type="submit" tone="line" aria-label="Add question" className="w-11 shrink-0 !px-0"><Plus size={18} /></Button>
        </form>
      </div>

      <article className="flex flex-col rounded-xl border border-rule bg-card p-6 shadow-card md:rotate-[0.6deg]" aria-label="Visit brief preview">
        <header className="border-b border-plum/70 pb-3">
          <p className="font-serif text-2xl">Visit brief</p>
          <p className="text-xs text-muted">{PERSON.name} · {PERSON.age} · 15 December 2026 · sample</p>
        </header>
        <p className="eyebrow mt-4">Outside the printed range</p>
        <ul className="tnum mt-2 space-y-1 text-sm">
          {outside.map((r) => (
            <li key={r.id} className="flex justify-between gap-3">
              <span>{r.name}</span>
              <span className="font-mono">{latest(r)} <span className="text-muted">({rangeText(r)})</span></span>
            </li>
          ))}
        </ul>
        <p className="eyebrow mt-5">My questions</p>
        <ol className="mt-2 flex-1 list-decimal space-y-2 pl-4 font-serif text-lg leading-snug">
          {picked.map((q) => <li key={q}>{q}</li>)}
        </ol>
        {!picked.length && <p className="text-sm text-muted">No questions chosen yet.</p>}
        <div className="mt-5 flex flex-wrap gap-2">
          <Button onClick={copy}>{status.startsWith('Copied') ? <Check size={16} /> : <Copy size={16} />} Copy brief</Button>
          <Button tone="line" onClick={() => setRoom(true)} disabled={!picked.length}><Maximize2 size={15} /> Appointment mode</Button>
        </div>
        <p role="status" className="mt-2 min-h-5 text-xs text-accent">{status}</p>
      </article>

      <Dialog open={room} title="In the room" onClose={() => setRoom(false)}>
        <p className="text-sm">Tick each question as you ask it.</p>
        <ul className="space-y-2">
          {picked.map((q) => (
            <li key={q}>
              <label className="flex cursor-pointer gap-4 rounded-xl border border-rule p-4">
                <input type="checkbox" checked={asked.includes(q)} onChange={() => setAsked((a) => (a.includes(q) ? a.filter((x) => x !== q) : [...a, q]))} className="mt-1.5 h-5 w-5 shrink-0 accent-plum" />
                <span className={`font-serif text-2xl leading-snug text-plum ${asked.includes(q) ? 'line-through opacity-50' : ''}`}>{q}</span>
              </label>
            </li>
          ))}
        </ul>
      </Dialog>
    </div>
  )
}
