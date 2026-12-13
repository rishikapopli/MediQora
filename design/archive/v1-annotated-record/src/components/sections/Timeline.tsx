import { useState } from 'react'
import type { EventKind, TimelineEvent } from '../../data/sample'
import { records } from '../../services/records'
import { SectionHeading } from '../ui/SectionHeading'

const EVENTS = records.listTimeline()
const KINDS: Record<EventKind, { label: string; dot: string }> = {
  report: { label: 'Reports', dot: 'bg-mark' },
  visit: { label: 'Visits', dot: 'bg-sheet' },
  medicine: { label: 'Medicines', dot: 'bg-[#e0b45a]' },
  note: { label: 'Your notes', dot: 'bg-[#8fc4bd]' },
}
const connected = (a: TimelineEvent, b: TimelineEvent) => a.links.includes(b.id) || b.links.includes(a.id)
const at = (i: number) => ((i + 0.5) / EVENTS.length) * 100

export function Timeline() {
  const [selected, setSelected] = useState('e6')
  const [kind, setKind] = useState<EventKind | null>(null)
  const current = EVENTS.find((e) => e.id === selected)!
  const related = EVENTS.filter((e) => connected(current, e))
  const faded = (e: TimelineEvent) => kind !== null && e.kind !== kind
  const arcs = EVENTS.flatMap((to, j) => to.links.map((id) => ({ i: EVENTS.findIndex((e) => e.id === id), j })))

  return (
    <section id="timeline" className="bg-ink py-24 text-sheet lg:py-32">
      <div className="wrap">
        <SectionHeading label="Health timeline" title={<>Follow the <em>thread</em>.</>}>
          A result leads to a visit, a visit to a prescription, a repeat test to a new question. MediQora keeps those connections in view.
        </SectionHeading>

        <div className="mt-10 flex flex-wrap gap-2" role="group" aria-label="Highlight by type">
          {(Object.keys(KINDS) as EventKind[]).map((k) => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(kind === k ? null : k)} className={`flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm ${kind === k ? 'border-sheet bg-sheet/15' : 'border-sheet/25'}`}>
              <span className={`h-2.5 w-2.5 rounded-full ${KINDS[k].dot}`} /> {KINDS[k].label}
            </button>
          ))}
        </div>

        {/* Wide screens: an arc diagram, in order of date. */}
        <div className="mt-10 hidden lg:block">
          <svg viewBox="0 0 1000 170" preserveAspectRatio="none" className="h-44 w-full" aria-hidden="true">
            {arcs.map(({ i, j }) => {
              const a = at(i) * 10
              const b = at(j) * 10
              const lit = EVENTS[i].id === selected || EVENTS[j].id === selected
              return <path key={`${i}-${j}`} d={`M${a} 170 C ${a} ${170 - (b - a) * 0.75}, ${b} ${170 - (b - a) * 0.75}, ${b} 170`} fill="none" stroke={lit ? '#d9e6a8' : 'rgba(252,250,244,0.18)'} strokeWidth={lit ? 2 : 1} vectorEffect="non-scaling-stroke" />
            })}
          </svg>
          <ol className="grid grid-cols-8 border-t border-sheet/40">
            {EVENTS.map((e) => (
              <li key={e.id} className={faded(e) ? 'opacity-30' : ''}>
                <button type="button" aria-pressed={e.id === selected} onClick={() => setSelected(e.id)} className="group flex w-full flex-col items-center px-1 text-center">
                  <span className={`-mt-2 h-4 w-4 rounded-full ring-ink ring-4 ${KINDS[e.kind].dot} ${e.id === selected ? 'scale-125 outline-2 outline-offset-4 outline-mark' : ''}`} />
                  <span className="mt-4 font-mono text-[0.68rem] opacity-70">{e.date}</span>
                  <span className={`mt-1 font-serif text-base leading-tight group-hover:underline ${e.id === selected ? 'text-mark' : ''}`}>{e.title}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        {/* Narrow screens: a vertical spine. */}
        <ol className="mt-10 ml-2 border-l border-sheet/30 lg:hidden">
          {EVENTS.map((e) => (
            <li key={e.id} className={`relative pl-6 ${faded(e) ? 'opacity-30' : ''}`}>
              <span aria-hidden className={`absolute top-5 -left-[7px] h-3.5 w-3.5 rounded-full ring-ink ring-4 ${KINDS[e.kind].dot}`} />
              <button type="button" aria-expanded={e.id === selected} onClick={() => setSelected(e.id)} className="w-full py-3.5 text-left">
                <span className="block font-mono text-xs opacity-70">{e.date}{connected(current, e) && <span className="text-mark"> · connected</span>}</span>
                <span className={`font-serif text-xl ${e.id === selected ? 'text-mark' : ''}`}>{e.title}</span>
                {e.id === selected && <span className="mt-1 block text-sm opacity-85">{e.detail}</span>}
              </button>
            </li>
          ))}
        </ol>

        <div className="mt-10 grid gap-8 border-t border-sheet/25 pt-8 lg:grid-cols-2" aria-live="polite">
          <div className="hidden lg:block">
            <p className="font-mono text-xs opacity-70">{current.date}</p>
            <p className="mt-2 font-serif text-3xl">{current.title}</p>
            <p className="mt-3 max-w-md opacity-85">{current.detail}</p>
          </div>
          <div>
            <p className="eyebrow !text-sage">Connected in your record</p>
            <ul className="mt-3">
              {related.map((e) => (
                <li key={e.id} className="border-b border-sheet/15">
                  <button type="button" onClick={() => setSelected(e.id)} className="flex min-h-12 w-full items-center gap-3 text-left hover:text-mark">
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${KINDS[e.kind].dot}`} />
                    <span className="flex-1">{e.title}</span>
                    <span className="font-mono text-xs opacity-70">{e.date}</span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs opacity-65">A connection means the events are related in your record, not that one caused another.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
