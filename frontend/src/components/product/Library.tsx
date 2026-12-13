import { FileText, Search } from 'lucide-react'
import { useState } from 'react'
import { REPORTS } from '../../data/sample'

const DOCS = [
  ...REPORTS.map((r) => ({ name: `Blood test · ${r.lab}`, date: r.date, type: 'Lab report', pages: r.pages })).reverse(),
  { name: 'Ultrasound · abdomen', date: '2 November 2026', type: 'Scan report', pages: 2 },
  { name: 'Ultrasound · abdomen', date: '4 June 2025', type: 'Scan report', pages: 2 },
  { name: 'Prescription · Dr. Rao', date: '20 March 2025', type: 'Prescription', pages: 1 },
]
const TYPES = ['All', 'Lab report', 'Scan report', 'Prescription']

export function Library() {
  const [q, setQ] = useState('')
  const [type, setType] = useState('All')
  const hits = DOCS.filter((d) => (type === 'All' || d.type === type) && `${d.name} ${d.date}`.toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <div>
      <p className="font-serif text-3xl">Your health library</p>
      <label className="mt-4 flex items-center gap-2 border-b-2 border-plum">
        <Search size={17} />
        <span className="sr-only">Search documents</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by lab, doctor or year" className="min-h-11 w-full min-w-0 bg-transparent text-sm outline-none" />
      </label>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter by type">
        {TYPES.map((t) => (
          <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)} className={`min-h-9 rounded-full border px-3 text-xs font-medium ${type === t ? 'border-plum bg-plum text-card' : 'border-rule'}`}>{t}</button>
        ))}
      </div>
      <ul className="mt-4 grid gap-x-6 md:grid-cols-2">
        {hits.map((d) => (
          <li key={d.name + d.date} className="flex items-center gap-3 border-b border-rule py-3">
            <span className="grid h-12 w-10 shrink-0 place-items-center bg-oat"><FileText size={17} strokeWidth={1.4} /></span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">{d.name}</span>
              <span className="text-xs text-muted">{d.date} · {d.type} · {d.pages} {d.pages === 1 ? 'page' : 'pages'}</span>
            </span>
          </li>
        ))}
      </ul>
      {!hits.length && <p className="py-6 text-sm text-muted">No documents match.</p>}
    </div>
  )
}
