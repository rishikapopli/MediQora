import { useState } from 'react'
import { HISTORY } from '../sections/sample'
import { Trend } from '../sections/Trend'
import { isLow, TESTS } from './data'
import { Title } from './parts'

export function Trends() {
  const [from, setFrom] = useState(2)
  const [to, setTo] = useState(3)
  const pick = (label: string, value: number, set: (i: number) => void) => (
    <label className="flex items-center gap-2 text-sm font-semibold">
      {label}
      <select value={value} onChange={(e) => set(Number(e.target.value))} className="min-h-11 rounded-full border border-rule bg-porcelain px-4">
        {HISTORY.map((h, i) => <option key={h.date} value={i}>{h.date}</option>)}
      </select>
    </label>
  )
  return (
    <>
      <Title note="What moved between your reports.">Trends</Title>
      <div className="grid items-start gap-5 lg:grid-cols-[1.15fr_1fr]">
        <figure className="rounded-3xl bg-card p-5 sm:p-7">
          <figcaption className="flex justify-between"><span className="font-serif text-3xl">Vitamin D</span><span className="text-sm text-muted">ng/mL</span></figcaption>
          <Trend on={to} setOn={setTo} />
        </figure>
        <section className="rounded-3xl bg-card p-5 sm:p-7">
          <h2 className="text-3xl">Compare two reports</h2>
          <div className="mt-4 flex flex-wrap gap-3">{pick('From', from, setFrom)}{pick('To', to, setTo)}</div>
          <table className="mt-5 w-full text-left">
            <thead className="text-xs text-muted"><tr><th className="py-2 font-semibold">Test</th><th className="text-right font-semibold">From</th><th className="text-right font-semibold">To</th><th className="text-right font-semibold">Change</th></tr></thead>
            <tbody className="tnum">
              {TESTS.map((t) => {
                const d = Math.round((t.values[to] - t.values[from]) * 10) / 10
                return (
                  <tr key={t.name} className={`border-t border-rule ${isLow(t, to) ? 'bg-blush font-semibold' : ''}`}>
                    <th scope="row" className="py-3 pl-1">{t.name}</th>
                    <td className="text-right">{t.values[from]}</td>
                    <td className="text-right">{t.values[to]}</td>
                    <td className="pr-1 text-right">{d === 0 ? 'same' : `${d > 0 ? '↑' : '↓'} ${Math.abs(d)}`}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <p className="mt-4 text-sm text-muted">Shaded rows are below the lab’s range on the “To” date. A change on its own does not say why.</p>
        </section>
      </div>
    </>
  )
}
