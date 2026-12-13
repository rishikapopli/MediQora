import { motion } from 'framer-motion'
import { useState } from 'react'
import { HISTORY, RANGE } from './sample'

const X = (i: number) => 56 + i * 112
const Y = (v: number) => 250 - (v - 10) * 6.6
const inRange = (v: number) => v >= RANGE.low && v <= RANGE.high

export function History() {
  const [on, setOn] = useState(3)
  const now = HISTORY[on]
  const before = HISTORY[on - 1]
  const diff = before ? now.value - before.value : 0
  return (
    <section id="history" className="bg-oat py-24 lg:py-32">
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
          <svg viewBox="0 0 420 290" className="scene mt-4 w-full overflow-visible" aria-label="Vitamin D on four dates">
            <rect x="24" y={Y(45)} width="388" height={Y(RANGE.low) - Y(45)} fill="var(--color-moss)" opacity=".45" />
            <text x="408" y={Y(45) + 18} textAnchor="end" fontSize="12" fill="var(--color-soft)">lab range {RANGE.low}–{RANGE.high}</text>
            {[20, 30, 40].map((v) => (
              <g key={v}>
                <path d={`M24 ${Y(v)}H412`} stroke="var(--color-rule)" />
                <text x="16" y={Y(v) + 4} textAnchor="end" fontSize="12" fill="var(--color-muted)">{v}</text>
              </g>
            ))}
            <motion.path d={HISTORY.map((h, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(h.value)}`).join('')} fill="none" stroke="var(--color-plum)" strokeWidth="2.5" strokeLinejoin="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.4 }} />
            {HISTORY.map((h, i) => (
              <g key={h.month} role="button" tabIndex={0} aria-pressed={on === i} aria-label={`${h.date}: ${h.value} ${RANGE.unit}`} onClick={() => setOn(i)} onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setOn(i))} className="cursor-pointer">
                <rect x={X(i) - 40} y="10" width="80" height="276" fill="transparent" />
                {on === i && <path d={`M${X(i)} ${Y(h.value) + 10}V258`} stroke="var(--color-coral-deep)" strokeDasharray="3 4" />}
                <circle cx={X(i)} cy={Y(h.value)} r={on === i ? 10 : 7} fill={on === i ? 'var(--color-coral-deep)' : 'var(--color-plum)'} stroke="var(--color-card)" strokeWidth="3" />
                <text x={X(i)} y={Y(h.value) - 17} textAnchor="middle" fontSize="22" fill="var(--color-plum)" style={{ fontFamily: 'var(--font-serif)' }}>{h.value}</text>
                <text x={X(i)} y="280" textAnchor="middle" fontSize="14" fontWeight={on === i ? 700 : 400} fill="var(--color-plum)">{h.month}</text>
              </g>
            ))}
          </svg>
          <p className="mt-3 px-2 text-xs text-muted">Labs can use different ranges. Each report keeps its own.</p>
        </figure>
      </div>
    </section>
  )
}
