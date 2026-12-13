import { useState } from 'react'
import { HISTORY, OTHERS, RANGE } from './sample'
import { Trend } from './Trend'

const inRange = (v: number) => v >= RANGE.low && v <= RANGE.high

export function History() {
  const [on, setOn] = useState(3)
  const now = HISTORY[on]
  const before = HISTORY[on - 1]
  const diff = before ? now.value - before.value : 0
  return (
    <section id="history" className="bg-oat py-16 lg:py-24">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <h2 className="text-[clamp(2.8rem,5.4vw,4.8rem)] leading-[0.96] tracking-[-0.02em]">One result is a dot. Four are <em className="text-emph">a story.</em></h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-soft">Keep your reports together and see what moved since last time. Choose a date on the line.</p>
          <div aria-live="polite" className="mt-9 border-t-2 border-plum pt-6">
            <p className="eyebrow">{now.date}</p>
            <p className="mt-2 font-serif text-4xl leading-tight">{before ? `${Math.abs(diff)} ${diff < 0 ? 'lower' : 'higher'} than in ${before.date.split(' ')[1]}.` : 'The first one you added.'}</p>
            <p className="mt-2 text-soft">{now.value} {RANGE.unit}, {inRange(now.value) ? 'inside' : 'below'} your lab’s range.</p>
          </div>
        </div>

        <figure className="rounded-[2rem] bg-card p-4 shadow-lift sm:p-8">
          <figcaption className="flex flex-wrap items-baseline justify-between gap-2 px-2">
            <span className="font-serif text-3xl">Vitamin D</span>
            <span className="text-sm text-muted">{RANGE.unit} · sample data</span>
          </figcaption>
          <Trend on={on} setOn={setOn} />
          <p className="mt-3 px-2 text-xs text-muted">Labs can use different ranges. Each report keeps its own.</p>
        </figure>
      </div>
      <ul className="wrap mt-6 grid gap-4 md:grid-cols-3">
        {OTHERS.map((o) => {
          const min = Math.min(...o.values)
          const span = Math.max(...o.values) - min || 1
          const y = (v: number) => 42 - ((v - min) / span) * 30
          return (
            <li key={o.name} className="flex items-center justify-between gap-4 rounded-2xl bg-card p-5">
              <div>
                <p className="font-serif text-2xl">{o.name}</p>
                <p className="text-sm text-muted">{o.note}</p>
                <p className="tnum mt-2 text-sm"><span className="text-muted">{o.values[0]} in March → </span><strong>{o.values[3]}</strong> {o.unit}</p>
              </div>
              <svg aria-hidden viewBox="0 0 96 54" className="h-14 w-24 shrink-0" fill="none">
                <path d={o.values.map((v, i) => `${i ? 'L' : 'M'}${6 + i * 28} ${y(v)}`).join('')} stroke="var(--color-plum)" strokeWidth="2" strokeLinejoin="round" />
                <circle cx="90" cy={y(o.values[3])} r="5" fill="var(--color-coral-deep)" />
              </svg>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
