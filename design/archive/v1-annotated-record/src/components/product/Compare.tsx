import { lazy, Suspense, useState } from 'react'
import { REPORTS, position, rangeText, type LabResult } from '../../data/sample'
import { records } from '../../services/records'
import { Tabs } from '../ui/Tabs'

const TrendChart = lazy(() => import('./TrendChart'))
const RESULTS = records.listResults()
const words = { above: 'above range', below: 'below range', within: 'within range' }

function change(r: LabResult, from: number, to: number) {
  const diff = Math.round((r.values[to] - r.values[from]) * 100) / 100
  const direction = diff > 0 ? `up ${diff}` : diff < 0 ? `down ${-diff}` : 'no change'
  return `${direction}, now ${words[position(r, r.values[to])]}`
}

export function Compare() {
  const [id, setId] = useState('tsh')
  const [from, setFrom] = useState(0)
  const [to, setTo] = useState(REPORTS.length - 1)
  const r = RESULTS.find((x) => x.id === id)!

  const picker = (label: string, value: number, set: (n: number) => void) => (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-moss">{label}</span>
      <select value={value} onChange={(e) => set(Number(e.target.value))} className="min-h-10 rounded-full border border-rule bg-sheet px-3">
        {REPORTS.map((p, i) => (
          <option key={p.id} value={i}>{p.date}</option>
        ))}
      </select>
    </label>
  )

  return (
    <div className="rounded-2xl border border-rule bg-sheet p-4 shadow-sheet sm:p-7">
      <Tabs label="Test to chart" value={id} onChange={setId} options={RESULTS.map((x) => ({ id: x.id, label: x.name }))} />
      <div className="mt-6 flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="font-serif text-2xl">{r.long}</h4>
        <p className="tnum font-mono text-sm text-moss">{r.unit} · printed range {rangeText(r)}</p>
      </div>
      <div className="mt-3 min-h-[268px]">
        <Suspense fallback={<p className="py-24 text-center text-moss">Loading chart…</p>}>
          <TrendChart key={r.id} r={r} />
        </Suspense>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-rule pt-5">
        {picker('Compare', from, setFrom)}
        {picker('with', to, setTo)}
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="tnum w-full text-left text-xs sm:text-sm">
          <thead className="eyebrow">
            <tr className="border-b border-ink/60">
              <th className="py-2 font-normal">Test</th>
              <th className="px-1.5 font-normal whitespace-nowrap">{REPORTS[from].short}</th>
              <th className="px-1.5 font-normal whitespace-nowrap">{REPORTS[to].short}</th>
              <th className="font-normal">What changed</th>
            </tr>
          </thead>
          <tbody>
            {RESULTS.map((x) => (
              <tr key={x.id} className={`border-b border-rule/60 ${x.id === id ? 'bg-mark/50' : ''}`}>
                <th scope="row" className="py-2.5 font-medium">
                  <button type="button" onClick={() => setId(x.id)} className="min-h-8 text-left underline decoration-rule underline-offset-4 hover:decoration-ink">{x.name}</button>
                </th>
                <td className="px-1.5 font-mono">{x.values[from]}</td>
                <td className="px-1.5 font-mono">{x.values[to]}</td>
                <td className="text-ink-soft">{from === to ? 'Same report' : change(x, from, to)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {(from === 0) !== (to === 0) && (
        <p className="mt-4 rounded-lg bg-ochre-wash px-4 py-3 text-sm text-ochre">
          These reports come from different labs. Methods and reference ranges can differ, so read small changes with care.
        </p>
      )}
    </div>
  )
}
