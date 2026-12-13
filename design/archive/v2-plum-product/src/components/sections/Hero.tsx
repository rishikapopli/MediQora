import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, ArrowRight, MousePointerClick } from 'lucide-react'
import { useState } from 'react'
import { PERSON, REPORTS, result } from '../../data/sample'
import { Blob, Bloom, Scribble, Sprig } from '../ui/Art'
import { Button, ButtonLink } from '../ui/Button'
import { Line } from '../ui/Reveal'
import type { PanelId } from './Panels'

const ROWS = [
  { id: 'hb', note: 'Haemoglobin carries oxygen in your red blood cells. 12.4 is inside the printed range.' },
  { id: 'vitd', note: 'Vitamin D helps your body absorb calcium. 36 is inside the range, up from 14 last year.' },
  { id: 'ldl', note: 'LDL is cholesterol that can build up in artery walls. 104 is just above the printed limit of 100.' },
  { id: 'tsh', note: 'TSH tells your thyroid how hard to work. 6.8 is above this lab’s range. It does not say why.' },
]
const tsh = result('tsh')

export function Hero({ onOpen }: { onOpen: (p: PanelId) => void }) {
  const [active, setActive] = useState('tsh')
  const note = ROWS.find((r) => r.id === active)!.note
  const { scrollY } = useScroll()
  const still = useReducedMotion()
  const slow = useTransform(scrollY, [0, 900], [0, still ? 0 : 90])
  const back = useTransform(scrollY, [0, 900], [0, still ? 0 : -60])

  return (
    <section id="top" className="on-dark relative overflow-hidden bg-plum pt-28 text-porcelain lg:pt-32">
      <div aria-hidden className="paper absolute inset-0 invert" />
      <div className="wrap relative grid items-center gap-16 pb-32 lg:grid-cols-[1.05fr_1fr] lg:gap-8 lg:pb-44">
        <div className="relative z-10">
          <p className="eyebrow !text-lavender">Your health. Your understanding.</p>
          <h1 className="mt-7 text-[clamp(3.3rem,6.5vw,6.4rem)] max-lg:text-[clamp(3.3rem,11vw,6.4rem)] leading-[0.92] tracking-[-0.02em]">
            <Line delay={0.05}>Medical</Line>
            <Line delay={0.15}>information,</Line>
            <Line delay={0.3} className="text-coral italic">made human.</Line>
          </h1>
          <p className="mt-8 max-w-md text-lg leading-relaxed text-lavender">
            Upload your medical reports, uncover meaningful insights, compare results over time, and feel more prepared for every healthcare decision.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button tone="coral" onClick={() => onOpen('start')}>
              Get started with MediQora <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
            </Button>
            <ButtonLink tone="ghost" href="#how">See how it works <ArrowDown size={17} /></ButtonLink>
          </div>
        </div>

        {/* A still life: the report, what it means, and how it has moved. */}
        <div className="relative mx-auto w-full max-w-[34rem] lg:min-h-[37rem]">
          <motion.div aria-hidden style={{ y: back }} className="absolute -top-10 -right-16 h-[30rem] w-[30rem] text-plum-soft">
            <Blob className="h-full w-full" />
          </motion.div>
          <motion.div style={{ y: slow }} aria-hidden className="absolute -top-20 -left-20 hidden sm:block">
            <Sprig className="h-72 w-44 -rotate-[24deg] text-lavender" leaf="var(--color-plum-soft)" />
          </motion.div>
          <Bloom className="drift-slow absolute -top-6 right-2 h-20 w-20 text-coral" />

          <motion.article initial={{ opacity: 0, y: 40, rotate: 0 }} animate={{ opacity: 1, y: 0, rotate: -2.5 }} transition={{ duration: 1, delay: 0.35 }} className="relative w-full bg-card p-6 text-plum shadow-lift sm:w-[84%] sm:p-7" aria-label="Sample lab report with selectable results">
            <header className="flex justify-between gap-3 border-b-2 border-plum pb-3">
              <div>
                <p className="font-serif text-2xl leading-none">{REPORTS[3].lab}</p>
                <p className="mt-1.5 text-xs text-muted">{PERSON.name} · {REPORTS[3].date}</p>
              </div>
              <p className="eyebrow self-start !text-[0.62rem]">Sample</p>
            </header>
            <ul className="mt-2">
              {ROWS.map(({ id }) => {
                const r = result(id)
                const on = id === active
                return (
                  <li key={id}>
                    <button type="button" aria-pressed={on} onClick={() => setActive(id)} className={`tnum grid w-full grid-cols-[1fr_auto_5rem] items-center gap-3 border-b border-rule px-2 py-3 text-left text-sm transition-colors ${on ? 'bg-blush' : 'hover:bg-oat'}`}>
                      <span className="font-medium">{r.name}</span>
                      <span className="relative px-2 font-mono">
                        {r.values[3]}
                        {on && <Scribble key={id} className="absolute -inset-x-1 -inset-y-2 h-[calc(100%+1rem)] w-[calc(100%+0.5rem)] text-emph" />}
                      </span>
                      <span className="text-right text-xs text-muted">{r.low === null ? `< ${r.high}` : `${r.low}–${r.high}`}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
            <p className="mt-3 flex items-center gap-2 text-xs text-muted"><MousePointerClick size={14} /> Choose a result to have it explained</p>
          </motion.article>

          <div className="relative -mt-3 sm:ml-auto sm:w-[78%] lg:-mt-6">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.7 }} className="rounded-tl-[2.5rem] bg-lavender p-6 text-plum shadow-lift" aria-live="polite">
              <p className="eyebrow !text-accent">Explained</p>
              <AnimatePresence mode="wait">
                <motion.p key={active} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="mt-2 min-h-[5.5rem] font-serif text-2xl leading-[1.15]">
                  {note}
                </motion.p>
              </AnimatePresence>
            </motion.div>
          </div>

          <div className="drift relative mt-4 w-60 bg-oat p-4 text-plum shadow-lift sm:-mt-4 sm:-ml-4 lg:absolute lg:-bottom-6 lg:-left-16 lg:mt-0 lg:ml-0">
            <p className="eyebrow !text-[0.62rem]">TSH over four reports</p>
            <svg viewBox="0 0 200 70" className="mt-2 w-full" role="img" aria-label={`TSH readings: ${tsh.values.join(', ')}`}>
              <rect y="34" width="200" height="30" fill="var(--color-moss)" opacity="0.55" />
              <motion.path d={tsh.values.map((v, i) => `${i ? 'L' : 'M'}${8 + i * 61} ${70 - v * 8}`).join(' ')} fill="none" stroke="var(--color-plum)" strokeWidth="2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 1.1, duration: 1.4 }} />
              {tsh.values.map((v, i) => <circle key={i} cx={8 + i * 61} cy={70 - v * 8} r="4" fill={v > 4.5 ? 'var(--color-emph)' : 'var(--color-plum)'} />)}
            </svg>
            <p className="tnum mt-1 flex justify-between text-[0.65rem] text-muted">{REPORTS.map((r) => <span key={r.id}>{r.short}</span>)}</p>
          </div>
        </div>
      </div>
      <svg viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-x-0 -bottom-px h-10 w-full text-porcelain sm:h-20">
        <path fill="currentColor" d="M0 90V50C220 6 430 2 700 34s520 52 740-22v78Z" />
      </svg>
    </section>
  )
}
