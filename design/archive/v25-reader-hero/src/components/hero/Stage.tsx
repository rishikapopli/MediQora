/* The hero picture: the reader, with pieces of the product around her. All sample data. */
import { motion } from 'framer-motion'
import { MessageCircleQuestion, Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'
import { ROWS } from '../sections/sample'
import { Reader } from './Reader'

function Card({ i, on, at, tilt = 0, children }: { i: number; on: number; at: string; tilt?: number; children: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + i * 0.25, duration: 0.6, ease: 'easeOut' }} className={`stage-card ${at}`}>
      <div style={{ rotate: `${tilt}deg` }} className={`h-full rounded-2xl bg-card p-[1em] shadow-lift transition-[translate,box-shadow] duration-500 ${on === i ? '-translate-y-1.5 ring-2 ring-coral-deep' : ''}`}>{children}</div>
    </motion.div>
  )
}

export function Stage({ on }: { on: number }) {
  return (
    <div className="stage">
      <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, ease: 'easeOut' }} className="stage-art">
        <Reader className="h-auto w-full" label="Illustration of a woman in an armchair, calmly reading her report on a tablet" />
      </motion.div>

      <div className="stage-cards">
        <Card i={0} on={on} tilt={-3} at="stage-report">
          <p className="text-[0.72em] tracking-[0.16em] text-muted uppercase">Sample report · 14 Nov</p>
          <p className="font-serif text-[1.6em] leading-tight">Blood test</p>
          <ul className="mt-[0.4em] border-t-2 border-plum">
            {ROWS.map((r) => (
              <li key={r.name} className={`flex justify-between gap-2 border-b border-rule px-[0.3em] py-[0.28em] ${r.flag ? 'bg-blush font-bold' : ''}`}>
                <span>{r.name}</span><span className="tnum">{r.value}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card i={2} on={on} at="stage-words">
          <p className="flex items-center gap-[0.4em] text-[0.78em] font-semibold text-accent"><Sparkles size="1.1em" aria-hidden /> AI explanation · sample</p>
          <p className="mt-[0.35em] font-serif text-[1.45em] leading-[1.12]">Your vitamin D is below the range this lab printed.</p>
          <p className="mt-[0.5em] inline-block rounded-full bg-lilac px-[0.7em] py-[0.15em] text-[0.75em]">From your report: Vitamin D</p>
        </Card>

        <Card i={1} on={on} tilt={2} at="stage-result">
          <p className="font-semibold">Vitamin D</p>
          <p className="leading-none"><span className="font-serif text-[2.8em]">18</span> <span className="text-[0.8em] text-muted">ng/mL</span></p>
          <svg viewBox="0 0 120 14" className="mt-[0.3em] w-full" aria-hidden>
            <rect y="4" width="120" height="6" rx="3" fill="#e0d3c8" />
            <rect x="36" y="4" width="84" height="6" rx="3" fill="#a9b68a" />
            <circle cx="21" cy="7" r="6" fill="#d9715a" stroke="#fffaf5" strokeWidth="2" />
          </svg>
          <p className="mt-[0.3em] text-[0.8em] font-semibold text-emph">Below lab range 30–100</p>
        </Card>

        <Card i={3} on={on} tilt={-2} at="stage-ask">
          <p className="flex items-center gap-[0.4em] text-[0.78em] font-semibold text-emph"><MessageCircleQuestion size="1.2em" aria-hidden /> Ask your doctor</p>
          <p className="mt-[0.3em] font-serif text-[1.35em] leading-[1.15]">Should we check my vitamin D again?</p>
        </Card>
      </div>
    </div>
  )
}
