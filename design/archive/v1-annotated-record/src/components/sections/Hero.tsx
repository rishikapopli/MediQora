import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowUpRight, BookOpen, Check, Pause, Play } from 'lucide-react'
import { useEffect, useState } from 'react'
import { PERSON, REPORTS, latest, position, rangeText, result } from '../../data/sample'
import { Sparkline } from '../product/Sparkline'
import { Button, ButtonLink } from '../ui/Button'
import { Tabs } from '../ui/Tabs'
import type { PanelId } from './Panels'

type Verb = 'understand' | 'compare' | 'research' | 'prepare'
const VERBS = [
  { id: 'understand', label: 'Understand.' },
  { id: 'compare', label: 'Compare.' },
  { id: 'research', label: 'Research.' },
  { id: 'prepare', label: 'Prepare.' },
] as const

const tsh = result('tsh')
const ROWS = ['hb', 'ldl', 'vitd', 'hba1c', 'tsh'].map(result)

function Annotation({ verb }: { verb: Verb }) {
  if (verb === 'understand')
    return (
      <>
        <p className="eyebrow">In plain words</p>
        <p className="mt-2 font-serif text-xl leading-snug">{tsh.plain} Yours is <span className="marker">above this lab’s range</span>.</p>
        <p className="mt-2 text-sm text-moss">One result does not show why. That is a question for your doctor.</p>
      </>
    )
  if (verb === 'compare')
    return (
      <>
        <p className="eyebrow">Across four reports</p>
        <div className="mt-2 flex items-end gap-4">
          <Sparkline r={tsh} className="h-14 flex-1" />
          <p className="tnum font-serif text-xl">3.1 → <span className="marker">6.8</span></p>
        </div>
        <p className="mt-2 text-sm text-moss">Higher on each report since {REPORTS[0].date}. The first two were within range.</p>
      </>
    )
  if (verb === 'research')
    return (
      <>
        <p className="eyebrow">Read further, with sources</p>
        <p className="mt-2 flex gap-3 font-serif text-xl leading-snug"><BookOpen className="mt-1 shrink-0 text-teal" size={20} />What a TSH test measures, and why it is ordered</p>
        <p className="mt-2 text-sm text-moss">Source: MedlinePlus, U.S. National Library of Medicine</p>
      </>
    )
  return (
    <>
      <p className="eyebrow">Added to your visit brief</p>
      <p className="mt-2 flex gap-3 font-serif text-xl leading-snug"><Check className="mt-1 shrink-0 text-teal" size={20} />“My TSH has risen across my last four reports. What could be behind that?”</p>
      <p className="mt-2 text-sm text-moss">Visit on 15 December · 3 questions</p>
    </>
  )
}

export function Hero({ onOpen }: { onOpen: (p: PanelId) => void }) {
  const reduced = useReducedMotion()
  const [verb, setVerb] = useState<Verb>('understand')
  const [playing, setPlaying] = useState(true)
  const [hovered, setHovered] = useState(false)
  const running = playing && !hovered && !reduced

  useEffect(() => {
    if (!running) return
    const t = setTimeout(() => {
      const i = VERBS.findIndex((v) => v.id === verb)
      setVerb(VERBS[(i + 1) % VERBS.length].id)
    }, 5500)
    return () => clearTimeout(t)
  }, [verb, running])

  const choose = (v: Verb) => {
    setVerb(v)
    setPlaying(false)
  }

  return (
    <section id="top" className="relative overflow-hidden pt-28 pb-20 lg:pt-36 lg:pb-28">
      <div aria-hidden className="grain absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
      <div className="wrap relative grid items-center gap-14 lg:grid-cols-[1.08fr_1fr] lg:gap-16">
        <div>
          <p className="eyebrow mb-6">Your personal health record, annotated</p>
          <h1 className="text-[clamp(3rem,7vw,5.6rem)] leading-[0.98]">
            A <em className="marker">clearer</em> way to navigate your health information.
          </h1>
          <p className="mt-7 max-w-lg text-lg leading-relaxed text-ink-soft">
            MediQora brings your reports, results and history into one place, and shows you exactly where every explanation comes from.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button onClick={() => onOpen('start')}>Get started <ArrowUpRight size={17} /></Button>
            <ButtonLink tone="line" href="#how">Try the walkthrough <ArrowDown size={17} /></ButtonLink>
          </div>
        </div>

        <div onPointerEnter={() => setHovered(true)} onPointerLeave={() => setHovered(false)} className="relative min-w-0">
          <Tabs className="mb-4 !flex-nowrap max-sm:flex max-sm:justify-between [&_button]:max-sm:px-2.5 [&_button]:max-sm:text-[0.8rem]" label="Understand, compare, research, prepare" options={VERBS} value={verb} onChange={choose} />

          <motion.article initial={{ opacity: 0, y: 24, rotate: 0 }} animate={{ opacity: 1, y: 0, rotate: 0.6 }} transition={{ duration: 0.9 }} className="rounded-xl border border-rule bg-sheet p-5 shadow-sheet sm:p-7" aria-label="Sample lab report">
            <header className="flex items-start justify-between gap-4 border-b border-ink/70 pb-3">
              <div>
                <p className="font-serif text-lg">{REPORTS[3].lab}</p>
                <p className="text-xs text-moss">{PERSON.name} · {PERSON.age} · {REPORTS[3].date}</p>
              </div>
              <span className="eyebrow rounded-full border border-rule px-2.5 py-1">Sample</span>
            </header>
            <ul>
              {ROWS.map((r, i) => {
                const focus = r.id === 'tsh'
                const out = position(r, latest(r)) !== 'within'
                return (
                  <motion.li key={r.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 + i * 0.09 }} className={`tnum grid grid-cols-[1fr_auto_auto] items-baseline gap-4 border-b border-rule/60 py-2.5 text-sm ${focus ? '-mx-2 rounded-md border-transparent bg-mark/70 px-2 font-medium' : ''}`}>
                    <span>{r.name}</span>
                    <span className={`font-mono ${out ? 'text-ochre' : ''}`}>{latest(r)} <span className="text-xs">{r.unit}</span></span>
                    <span className="w-20 text-right font-mono text-xs text-moss">{rangeText(r)}</span>
                  </motion.li>
                )
              })}
            </ul>
          </motion.article>

          <div aria-hidden className="ml-10 h-8 w-px bg-ink">
            <span className="block h-2 w-2 -translate-x-[3.5px] -translate-y-1 rounded-full bg-ink" />
          </div>
          <div className="relative min-h-44 rounded-xl border border-ink bg-sheet p-5 sm:ml-4 sm:p-6" aria-live={running ? 'off' : 'polite'}>
            {!reduced && (
              <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause the demonstration' : 'Play the demonstration'} className="absolute top-2 right-2 grid h-10 w-10 place-items-center rounded-full hover:bg-bone">
                {playing ? <Pause size={15} /> : <Play size={15} />}
              </button>
            )}
            <AnimatePresence mode="wait">
              <motion.div key={verb} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
                <Annotation verb={verb} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
