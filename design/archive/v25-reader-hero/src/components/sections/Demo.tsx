/* A walk through the product with a made-up report. The tabs change what is shown; nothing is uploaded here. */
import { motion } from 'framer-motion'
import { ArrowRight, FileText, MessageCircleQuestion, Sparkles, Upload } from 'lucide-react'
import { useState } from 'react'
import { ROWS } from './sample'

const STEPS = [
  { tab: 'Upload', head: 'Add a PDF or a photo', text: 'MediQora reads it, then shows you your own pages beside what it read.' },
  { tab: 'Results', head: 'Every value beside your lab’s range', text: 'Anything read unclearly is marked for you to check against the paper.' },
  { tab: 'Explanation', head: 'Plain words, with sources', text: 'Press a button and the AI explains in English, Hindi or Punjabi, and says where it got each point.' },
  { tab: 'Questions', head: 'A page for your visit', text: 'Keep the questions that matter to you and print them.' },
]

const Sheet = () => (
  <div className="rounded-xl border border-rule bg-white p-5 text-[0.8rem]">
    <p className="font-serif text-2xl">Blood test</p>
    <p className="text-muted">Sample lab · 14 November</p>
    <ul className="mt-3 border-t-2 border-plum">
      {ROWS.map((r) => (
        <li key={r.name} className="grid grid-cols-[1fr_3rem_5rem] border-b border-rule py-1.5">
          <span>{r.name}</span><span className="tnum text-right">{r.value}</span><span className="text-right text-muted">{r.range}</span>
        </li>
      ))}
    </ul>
  </div>
)

function Screen({ step }: { step: number }) {
  if (step === 0)
    return (
      <div className="grid gap-4 sm:grid-cols-[1fr_1.2fr]">
        <div className="grid place-items-center rounded-2xl border-2 border-dashed border-plum/30 p-6 text-center">
          <div>
            <Upload aria-hidden className="mx-auto" size={28} />
            <p className="mt-3 font-semibold">sample-report.pdf</p>
            <p className="text-sm text-muted">PDF, PNG or JPEG</p>
          </div>
        </div>
        <div>
          <p className="mb-2 flex items-center justify-between text-sm font-semibold">Your document <span className="rounded-full bg-lavender px-3 py-0.5">Blood report</span></p>
          <Sheet />
        </div>
      </div>
    )
  if (step === 1)
    return (
      <div>
        <p className="font-serif text-2xl">1 outside your lab’s range, 3 inside</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {ROWS.map((r) => (
            <li key={r.name} className={`rounded-2xl p-4 ${r.flag ? 'bg-blush' : 'bg-porcelain'}`}>
              <p className="flex items-center justify-between gap-2 font-semibold">{r.name}<span className="text-sm">{r.flag ? 'Low' : 'Inside range'}</span></p>
              <p className="tnum font-serif text-4xl">{r.value}</p>
              <p className="text-sm text-muted">Lab’s range {r.range}</p>
            </li>
          ))}
        </ul>
      </div>
    )
  if (step === 2)
    return (
      <div className="rounded-2xl bg-porcelain p-5 sm:p-6">
        <p className="flex items-center gap-2 text-sm font-semibold text-accent"><Sparkles size={16} aria-hidden /> AI analysis · sample</p>
        <p className="mt-3 font-serif text-2xl leading-snug sm:text-3xl">Your vitamin D is 18 ng/mL, below the 30 to 100 this lab printed. The other three results are inside their ranges.</p>
        <p className="mt-4 text-soft">A low result can have more than one reason. Your doctor can say whether it matters for you.</p>
        <p className="mt-5 flex flex-wrap gap-2 text-sm"><span className="rounded-full bg-card px-3 py-1">Source: your report</span><span className="rounded-full bg-card px-3 py-1">Source: MedlinePlus, vitamin D test</span></p>
        <p className="mt-4 text-xs text-muted">Sample wording. It can be wrong; it is not a diagnosis.</p>
      </div>
    )
  return (
    <div className="mx-auto max-w-md bg-card p-6 shadow-lift">
      <p className="flex items-center gap-2 font-serif text-3xl"><MessageCircleQuestion aria-hidden /> Things to ask</p>
      <ol className="mt-4 list-decimal space-y-3 border-t border-dashed border-plum/40 pt-4 pl-5 text-lg leading-snug">
        <li>Should we check my vitamin D again, and when?</li>
        <li>Could anything in my routine explain it?</li>
        <li>Do my other results need another look?</li>
      </ol>
    </div>
  )
}

export function Demo() {
  const [step, setStep] = useState(0)
  return (
    <section id="product" className="bg-porcelain py-16 lg:py-24">
      <div className="wrap">
        <h2 className="max-w-3xl text-[clamp(2.8rem,5.4vw,4.8rem)] leading-[0.98] tracking-[-0.02em]">From a page of numbers to <em className="text-emph">something you can use.</em></h2>
        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[0.8fr_1.6fr] lg:gap-12">
          <ol role="tablist" aria-label="Product walkthrough" className="grid grid-cols-2 gap-2 lg:block">
            {STEPS.map((s, i) => (
              <li key={s.tab} role="presentation">
                <button type="button" role="tab" aria-selected={step === i} aria-controls="demo-screen" onClick={() => setStep(i)} className={`h-full w-full border-l-4 py-3 pl-4 text-left transition-colors lg:py-4 ${step === i ? 'border-coral-deep' : 'border-rule hover:border-clay'}`}>
                  <span className="block font-serif text-2xl lg:text-3xl">{s.tab}</span>
                  <span className={`mt-1 hidden text-soft lg:block ${step === i ? '' : 'opacity-60'}`}><strong className="block text-plum">{s.head}</strong>{s.text}</span>
                </button>
              </li>
            ))}
          </ol>

          <figure>
            <div className="overflow-hidden rounded-[1.75rem] bg-card shadow-lift">
              <div className="flex items-center justify-between gap-3 border-b border-rule px-5 py-3">
                <span className="flex items-center gap-2 font-serif text-2xl"><FileText size={18} aria-hidden /> My reports</span>
                <span className="rounded-full bg-oat px-3 py-1 text-xs font-semibold">Sample data</span>
              </div>
              <motion.div key={step} id="demo-screen" role="tabpanel" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="p-5 sm:p-7 lg:min-h-[25rem]">
                <Screen step={step} />
              </motion.div>
            </div>
            <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <span className="text-soft lg:hidden"><strong className="block text-plum">{STEPS[step].head}</strong>{STEPS[step].text}</span>
              <a href="#/start" className="group inline-flex min-h-12 items-center gap-2 text-sm font-semibold underline decoration-coral-deep decoration-2 underline-offset-8">Try it with your own report <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></a>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}
