import { Clock3, FileText, FolderLock, LayoutList, ScanLine, Search, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { PERSON, REPORTS, latest, position, rangeText } from '../../data/sample'
import { records } from '../../services/records'
import { RangeBar } from '../product/RangeBar'
import { Sparkline } from '../product/Sparkline'
import { SectionHeading } from '../ui/SectionHeading'

type View = 'today' | 'vault' | 'report'
const NAV: { id: View; label: string; icon: LucideIcon }[] = [
  { id: 'today', label: 'Today', icon: LayoutList },
  { id: 'vault', label: 'Vault', icon: FolderLock },
  { id: 'report', label: 'Report', icon: ScanLine },
]
const RESULTS = records.listResults()
const DOCS = [
  ...REPORTS.map((r) => ({ name: `Blood test · ${r.lab}`, date: r.date, type: 'Lab report', pages: r.pages })).reverse(),
  { name: 'Prescription · Dr. Rao', date: '20 March 2025', type: 'Prescription', pages: 1 },
  { name: 'Ultrasound · abdomen', date: '2 November 2026', type: 'Scan report', pages: 2 },
  { name: 'Ultrasound · abdomen', date: '4 June 2025', type: 'Scan report', pages: 2 },
]
const TYPES = ['All', 'Lab report', 'Prescription', 'Scan report']

function Today({ go }: { go: (v: View) => void }) {
  return (
    <div>
      <p className="font-serif text-3xl leading-tight">Good morning, {PERSON.name.split(' ')[0]}.</p>
      <p className="mt-1 text-sm text-moss">Since your last report: two values are outside their printed range.</p>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {RESULTS.filter((r) => ['tsh', 'ldl', 'hba1c', 'vitd'].includes(r.id)).map((r) => (
          <li key={r.id} className="rounded-xl border border-rule p-4">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-medium">{r.name}</span>
              <span className={`text-xs ${position(r, latest(r)) === 'within' ? 'text-teal' : 'text-ochre'}`}>{position(r, latest(r))} range</span>
            </div>
            <p className="tnum mt-1 font-serif text-3xl">{latest(r)} <span className="font-mono text-xs text-moss">{r.unit}</span></p>
            <Sparkline r={r} className="mt-2 h-9 w-full" />
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-mist p-4">
        <p className="flex items-center gap-3 text-sm"><Clock3 size={18} /> Visit with Dr. Rao on 15 December</p>
        <span className="flex gap-4 text-sm font-medium">
          <button type="button" onClick={() => go('report')} className="min-h-10 underline underline-offset-4">Open latest report</button>
          <a href="#timeline" className="flex min-h-10 items-center underline underline-offset-4">Timeline</a>
        </span>
      </div>
    </div>
  )
}

function Vault({ go }: { go: (v: View) => void }) {
  const [q, setQ] = useState('')
  const [type, setType] = useState('All')
  const hits = DOCS.filter((d) => (type === 'All' || d.type === type) && `${d.name} ${d.date}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <div>
      <p className="font-serif text-3xl">Medical Vault</p>
      <label className="mt-4 flex items-center gap-2 rounded-full border border-rule px-4">
        <Search size={16} />
        <span className="sr-only">Search documents</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by lab, doctor or year" className="min-h-11 w-full min-w-0 bg-transparent text-sm outline-none" />
      </label>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter by type">
        {TYPES.map((t) => (
          <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)} className={`min-h-9 rounded-full border px-3 text-xs ${type === t ? 'border-ink bg-ink text-sheet' : 'border-rule'}`}>{t}</button>
        ))}
      </div>
      <ul className="mt-3 divide-y divide-rule">
        {hits.map((d) => {
          const latestReport = d.date === REPORTS[3].date
          const body = (
            <>
              <FileText size={18} className="shrink-0 text-teal" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{d.name}</span>
                <span className="text-xs text-moss">{d.date} · {d.type} · {d.pages} {d.pages === 1 ? 'page' : 'pages'}</span>
              </span>
              {latestReport && <span className="text-xs font-medium underline">Open</span>}
            </>
          )
          return (
            <li key={d.name + d.date}>
              {latestReport ? <button type="button" onClick={() => go('report')} className="flex w-full items-center gap-3 py-3 text-left">{body}</button> : <div className="flex items-center gap-3 py-3">{body}</div>}
            </li>
          )
        })}
      </ul>
      {!hits.length && <p className="py-6 text-sm text-moss">No documents match.</p>}
    </div>
  )
}

/** The signature interaction: a value and the line it came from, lit together. */
function ReportView() {
  const [id, setId] = useState('tsh')
  const r = RESULTS.find((x) => x.id === id)!
  return (
    <div>
      <p className="font-serif text-3xl">{REPORTS[3].date}</p>
      <p className="text-sm text-moss">{REPORTS[3].lab} · select a result to see where it came from</p>
      <div className="mt-5 grid gap-4 md:grid-cols-[1fr_1.15fr]">
        <ul className="space-y-1">
          {RESULTS.map((x) => (
            <li key={x.id}>
              <button type="button" aria-pressed={x.id === id} onClick={() => setId(x.id)} className={`tnum w-full rounded-lg px-3 py-2 text-left ${x.id === id ? 'bg-mark' : 'hover:bg-bone/60'}`}>
                <span className="flex justify-between gap-2 text-sm"><span>{x.name}</span><span className="font-mono">{latest(x)}</span></span>
                <RangeBar r={x} />
              </button>
            </li>
          ))}
        </ul>
        <div className="rounded-lg border border-rule bg-bone/40 p-4" aria-live="polite">
          <p className="eyebrow mb-3">Original · page 2</p>
          <div className="space-y-1 font-mono text-[0.68rem] leading-6">
            {RESULTS.map((x) => (
              <p key={x.id} className={`flex justify-between gap-2 px-1 ${x.id === id ? 'rounded bg-mark outline outline-ink' : 'opacity-45'}`}>
                <span className="truncate">{x.name.toUpperCase()}</span><span className="shrink-0">{latest(x)} [{rangeText(x)}]</span>
              </p>
            ))}
          </div>
          <p className="mt-4 border-t border-rule pt-3 text-sm text-ink-soft">{r.plain}</p>
        </div>
      </div>
    </div>
  )
}

export function Workspace() {
  const [view, setView] = useState<View>('today')
  return (
    <section id="record" className="py-24 lg:py-32">
      <div className="wrap">
        <SectionHeading center label="Your record" title={<>Everything in one place, with its <em>receipts</em>.</>}>
          A look inside the product, using fictional data. Move between today, your vault and a report.
        </SectionHeading>
        <div className="mt-14 overflow-hidden rounded-3xl border border-ink/80 bg-sheet shadow-sheet md:grid md:grid-cols-[12.5rem_1fr]">
          <nav aria-label="Product preview" className="flex gap-1 border-b border-rule bg-bone/50 p-3 md:flex-col md:border-r md:border-b-0 md:p-4">
            {NAV.map(({ id, label, icon: Icon }) => (
              <button key={id} type="button" aria-current={view === id ? 'page' : undefined} onClick={() => setView(id)} className={`flex min-h-11 flex-1 items-center justify-center gap-3 rounded-lg px-3 text-sm md:flex-none md:justify-start ${view === id ? 'bg-ink text-sheet' : 'hover:bg-sheet'}`}>
                <Icon size={17} /> {label}
              </button>
            ))}
            <p className="mt-auto hidden pt-8 text-xs text-moss md:block">{PERSON.name}<br />Sample record</p>
          </nav>
          <div className="min-h-[34rem] min-w-0 p-5 sm:p-8">
            {view === 'today' && <Today go={setView} />}
            {view === 'vault' && <Vault go={setView} />}
            {view === 'report' && <ReportView />}
          </div>
        </div>
      </div>
    </section>
  )
}
