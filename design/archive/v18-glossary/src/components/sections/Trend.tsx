import { motion } from 'framer-motion'
import { HISTORY, RANGE } from './sample'

const X = (i: number) => 56 + i * 112
const Y = (v: number) => 250 - (v - 10) * 6.6

/* Vitamin D on four dates against the lab's range. */
export function Trend({ on, setOn }: { on: number; setOn: (i: number) => void }) {
  return (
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
  )
}
