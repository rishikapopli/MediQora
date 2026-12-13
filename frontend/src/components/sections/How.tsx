import { motion, useScroll, useSpring } from 'framer-motion'
import { Check, Copy, FileImage, FileText, Upload } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { QUESTIONS, latest, position, result } from '../../data/sample'
import { Button } from '../ui/Button'
import { Reveal } from '../ui/Reveal'

const PHASES = ['Reading the page', 'Holding back personal details', 'Finding results and terms', 'Drafting plain explanations']
const FOUND: [string, string][] = [['TSH', '6.8 µIU/mL'], ['HbA1c', '5.6 %'], ['LDL', '104 mg/dL'], ['Term', 'CLIA']]

function UploadDemo() {
  const [added, setAdded] = useState(false)
  return (
    <div className="bg-card p-5 shadow-lift sm:p-7">
      <div className="border-2 border-dashed border-clay p-6 text-center">
        <Upload className="mx-auto" size={28} strokeWidth={1.3} />
        <p className="mt-3 font-serif text-2xl">{added ? 'Sample report added' : 'Add your reports'}</p>
        <p className="mt-1 text-sm text-muted">{added ? 'citycare_nov2026.pdf · 4 pages' : 'This preview uses a sample file.'}</p>
        <Button className="mt-4 !min-h-11" tone={added ? 'line' : 'solid'} onClick={() => setAdded(!added)}>
          {added ? <><Check size={16} /> Added · undo</> : 'Use a sample report'}
        </Button>
      </div>
      <ul className="mt-4 flex flex-wrap gap-2 text-xs font-semibold" aria-label="File types">
        <li className="flex items-center gap-1.5 bg-blush px-3 py-2"><FileText size={14} /> PDF</li>
        <li className="flex items-center gap-1.5 bg-lilac px-3 py-2"><FileImage size={14} /> JPG</li>
        <li className="flex items-center gap-1.5 bg-moss px-3 py-2"><FileImage size={14} /> PNG</li>
        <li className="flex items-center gap-1.5 border border-dashed border-rule px-3 py-2 font-medium text-muted">DICOM · not yet supported</li>
      </ul>
    </div>
  )
}

function AnalyseDemo() {
  const [phase, setPhase] = useState(0)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (!seen || phase >= PHASES.length) return
    const t = setTimeout(() => setPhase((p) => p + 1), 900)
    return () => clearTimeout(t)
  }, [seen, phase])
  return (
    <motion.div onViewportEnter={() => setSeen(true)} viewport={{ once: true, amount: 0.5 }} className="on-dark bg-plum p-5 text-porcelain shadow-lift sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow !text-lavender">Example analysis</p>
        <button type="button" onClick={() => setPhase(0)} className="min-h-9 text-xs font-semibold underline underline-offset-4">Replay</button>
      </div>
      <ul className="mt-3 space-y-2.5" aria-live="polite">
        {PHASES.map((p, i) => (
          <li key={p} className={`text-sm transition-opacity ${i > phase ? 'opacity-35' : ''}`}>
            <span className="flex items-center justify-between gap-3">{p}{i < phase && <Check size={14} className="text-coral" />}</span>
            <span className="mt-1.5 block h-1 bg-porcelain/15">
              <span className="block h-full bg-coral transition-[width] duration-900 ease-linear" style={{ width: i < phase || (i === phase && seen) ? '100%' : '0%' }} />
            </span>
          </li>
        ))}
      </ul>
      <ul className="mt-5 flex min-h-20 flex-wrap content-start gap-2">
        {FOUND.slice(0, Math.max(0, phase)).map(([k, v]) => (
          <motion.li key={k} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="tnum bg-porcelain px-3 py-2 text-xs text-plum"><strong>{k}</strong> {v}</motion.li>
        ))}
      </ul>
    </motion.div>
  )
}

function UnderstandDemo() {
  const [status, setStatus] = useState('')
  const rows = ['tsh', 'ldl', 'hba1c', 'vitd'].map(result)
  async function copy() {
    try {
      await navigator.clipboard.writeText(QUESTIONS.slice(0, 3).map((q, i) => `${i + 1}. ${q}`).join('\n'))
      setStatus('Questions copied.')
    } catch {
      setStatus('Your browser blocked copying.')
    }
  }
  return (
    <div className="bg-card p-5 shadow-lift sm:p-7">
      <p className="eyebrow">Your summary · example</p>
      <p className="mt-2 font-serif text-2xl leading-snug">Two results are above this lab’s range. Two are inside it.</p>
      <ul className="mt-4 space-y-2">
        {rows.map((r) => {
          const inside = position(r, latest(r)) === 'within'
          const pct = Math.min(100, (latest(r) / ((r.high ?? latest(r)) * 1.5)) * 100)
          return (
            <li key={r.id} className="grid grid-cols-[6.5rem_1fr_3rem] items-center gap-3 text-sm">
              <span className="truncate">{r.name}</span>
              <span className="h-2.5 bg-oat"><span className={`block h-full ${inside ? 'bg-moss' : 'bg-coral'}`} style={{ width: `${pct}%` }} /></span>
              <span className="tnum text-right font-mono text-xs">{latest(r)}</span>
            </li>
          )
        })}
      </ul>
      <div className="mt-5 bg-lilac p-4">
        <p className="eyebrow !text-accent">Ask your doctor</p>
        <p className="mt-2 font-serif text-xl leading-snug">“{QUESTIONS[0]}”</p>
        <button type="button" onClick={copy} className="mt-2 inline-flex min-h-10 items-center gap-2 text-sm font-semibold underline underline-offset-4"><Copy size={14} /> Copy three questions</button>
        <p role="status" className="min-h-4 text-xs text-accent">{status}</p>
      </div>
    </div>
  )
}

const STEPS: { no: string; word: string; text: string; demo: ReactNode }[] = [
  { no: '01', word: 'Upload', text: 'Bring your medical information together.', demo: <UploadDemo /> },
  { no: '02', word: 'Analyse', text: 'Let MediQora organise and explain your information. You check what was read before it is saved.', demo: <AnalyseDemo /> },
  { no: '03', word: 'Understand', text: 'Turn information into meaningful insights, and into questions for the person who can answer them.', demo: <UnderstandDemo /> },
]

export function How() {
  const ref = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.7', 'end 0.7'] })
  const drawn = useSpring(scrollYProgress, { stiffness: 90, damping: 24 })
  return (
    <section id="how" className="relative bg-oat py-24 lg:py-36">
      <div aria-hidden className="paper absolute inset-0" />
      <div className="wrap relative">
        <Reveal className="text-center">
          <p className="eyebrow">How MediQora works</p>
          <h2 className="display mt-5">From reports to <em className="text-emph">real clarity.</em></h2>
        </Reveal>
        <ol ref={ref} className="relative mt-20 space-y-20 lg:space-y-28">
          {/* One thread ties the three steps into a single journey. */}
          <div aria-hidden className="absolute top-0 bottom-0 left-[1.1rem] w-px bg-clay lg:left-1/2">
            <motion.div style={{ scaleY: drawn }} className="h-full w-full origin-top bg-plum" />
          </div>
          {STEPS.map((s, i) => (
            <li key={s.no} className="relative grid gap-6 pl-14 lg:grid-cols-2 lg:gap-28 lg:pl-0">
              <span aria-hidden className="absolute top-1 left-0 grid h-9 w-9 place-items-center rounded-full bg-plum font-serif text-sm text-porcelain lg:top-1/2 lg:left-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2">{i + 1}</span>
              <Reveal className={`self-center ${i % 2 ? 'lg:order-2' : 'lg:text-right'}`}>
                <p aria-hidden className="font-serif text-7xl leading-none text-clay italic lg:text-9xl">{s.no}</p>
                <h3 className="mt-2 text-5xl">{s.word}</h3>
                <p className={`mt-3 max-w-sm text-lg text-soft ${i % 2 ? '' : 'lg:ml-auto'}`}>{s.text}</p>
              </Reveal>
              <Reveal delay={0.1} className={`min-w-0 ${i % 2 ? 'lg:-rotate-1' : 'lg:rotate-1'}`}>{s.demo}</Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
