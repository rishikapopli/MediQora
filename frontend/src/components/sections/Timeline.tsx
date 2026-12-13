import { MessageCircle } from 'lucide-react'
import { useState } from 'react'
import { position, rangeText } from '../../data/sample'
import { records } from '../../services/records'
import { Reveal } from '../ui/Reveal'
import { Tabs } from '../ui/Tabs'

const EVENTS = records.listTimeline()
const RESULTS = records.listResults()
const REPORT_OF: Record<string, number> = { e1: 0, e4: 1, e6: 2, e7: 3 }
const KIND = { report: 'Report', visit: 'Visit', medicine: 'Medicine', note: 'Your note' }

export function Timeline() {
  const [metric, setMetric] = useState('tsh')
  const [selected, setSelected] = useState('e7')
  const r = RESULTS.find((x) => x.id === metric)!
  const current = EVENTS.find((e) => e.id === selected)!

  const bounds = [...r.values, r.low ?? Math.min(...r.values) * 0.8, r.high ?? Math.max(...r.values)]
  const min = Math.min(...bounds) * 0.85
  const max = Math.max(...bounds) * 1.08
  const y = (v: number) => 190 - ((v - min) / (max - min)) * 165
  const x = (i: number) => ((i + 0.5) / EVENTS.length) * 1000
  const points = EVENTS.flatMap((e, i) => (e.id in REPORT_OF ? [{ e, i, v: r.values[REPORT_OF[e.id]] }] : []))
  const reading = (id: string) => (id in REPORT_OF ? r.values[REPORT_OF[id]] : null)
  const discuss = (id: string) => reading(id) !== null && position(r, reading(id)!) !== 'within'
  const currentValue = reading(current.id)

  return (
    <section id="timeline" className="py-24 lg:py-36">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal>
            <p className="eyebrow">Health timeline</p>
            <h2 className="display mt-5">See the <em className="text-emph">bigger picture.</em></h2>
            <p className="mt-6 max-w-lg text-lg text-soft">Follow a result across reports, alongside the visits, medicines and notes around it.</p>
          </Reveal>
          <Tabs label="Result to follow" value={metric} onChange={setMetric} options={RESULTS.map((v) => ({ id: v.id, label: v.name }))} />
        </div>

        <p className="mt-12 border-t border-plum pt-3 font-serif text-2xl italic">{r.long} <span className="font-sans text-sm text-muted not-italic">{r.unit} · printed range {rangeText(r)}</span></p>

        {/* Wide screens: one horizontal line of time. */}
        <div className="hidden lg:block">
          <svg viewBox="0 0 1000 200" className="mt-4 w-full" role="img" aria-label={`${r.name}: ${points.map((p) => `${p.e.month} ${p.v}`).join(', ')}`}>
            <rect x="0" width="1000" y={y(r.high ?? max)} height={y(r.low ?? min) - y(r.high ?? max)} fill="var(--color-moss)" opacity="0.4" />
            <path d={points.map((p, n) => `${n ? 'L' : 'M'}${x(p.i)} ${y(p.v)}`).join(' ')} fill="none" stroke="var(--color-plum)" strokeWidth="2" />
            {points.map((p) => (
              <g key={p.e.id}>
                <line x1={x(p.i)} x2={x(p.i)} y1={y(p.v)} y2="200" stroke="var(--color-clay)" strokeDasharray="2 4" />
                <circle cx={x(p.i)} cy={y(p.v)} r={p.e.id === selected ? 10 : 7} fill={discuss(p.e.id) ? 'var(--color-coral)' : 'var(--color-card)'} stroke="var(--color-plum)" strokeWidth="2" />
                <text x={x(p.i)} y={y(p.v) - 17} textAnchor="middle" fontSize="24" fontFamily="var(--font-serif)" fill="var(--color-plum)">{p.v}</text>
              </g>
            ))}
          </svg>
          <ol className="grid grid-cols-8 border-t border-plum">
            {EVENTS.map((e) => (
              <li key={e.id} className="border-r border-rule last:border-r-0">
                <button type="button" aria-pressed={e.id === selected} onClick={() => setSelected(e.id)} className={`flex h-full w-full flex-col items-start gap-2 p-3 text-left transition-colors ${e.id === selected ? 'bg-plum text-porcelain' : 'hover:bg-oat'}`}>
                  <span className="text-xs font-semibold">{e.date}</span>
                  <span className="font-serif text-lg leading-tight">{e.title}</span>
                  <span className="mt-auto text-[0.65rem] tracking-widest uppercase opacity-70">{KIND[e.kind]}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        {/* Narrow screens: the same story, read downwards. */}
        <ol className="mt-6 ml-2 border-l border-plum lg:hidden">
          {EVENTS.map((e) => (
            <li key={e.id} className="relative pl-6">
              <span aria-hidden className={`absolute top-5 -left-[7px] h-3.5 w-3.5 rounded-full border-2 border-plum ${discuss(e.id) ? 'bg-coral' : e.id in REPORT_OF ? 'bg-card' : 'bg-clay'}`} />
              <button type="button" aria-expanded={e.id === selected} onClick={() => setSelected(e.id)} className="flex w-full items-start justify-between gap-4 py-3.5 text-left">
                <span>
                  <span className="block text-xs font-semibold text-muted">{e.date} · {KIND[e.kind]}</span>
                  <span className="font-serif text-2xl leading-tight">{e.title}</span>
                  {e.id === selected && <span className="mt-1 block text-sm text-soft">{e.detail}</span>}
                </span>
                {reading(e.id) !== null && <span className="tnum font-serif text-3xl">{reading(e.id)}</span>}
              </button>
            </li>
          ))}
        </ol>

        <div className="mt-8 grid gap-5 lg:grid-cols-[1.2fr_1fr]" aria-live="polite">
          <div className="hidden bg-oat p-6 lg:block">
            <p className="text-xs font-semibold text-muted">{current.date} · {KIND[current.kind]}</p>
            <p className="mt-1 font-serif text-3xl">{current.title}</p>
            <p className="mt-2 text-soft">{current.detail}</p>
          </div>
          <div className="flex gap-4 bg-blush p-6">
            <MessageCircle size={24} strokeWidth={1.4} className="shrink-0" />
            <p>
              <span className="block font-serif text-2xl leading-tight">
                {currentValue !== null && discuss(current.id) ? `${r.name} ${currentValue} is outside the range. Worth discussing.` : 'Coral points are outside the printed range.'}
              </span>
              <span className="mt-2 block text-sm text-espresso">A trend is not a diagnosis. Your doctor can weigh it with your symptoms and history.</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
