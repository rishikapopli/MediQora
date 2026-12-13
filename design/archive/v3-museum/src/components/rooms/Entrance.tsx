import { motion } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import { useState } from 'react'
import { Chart, Prescription, Stethoscope, Vial } from '../art/Objects'
import { Visitor } from '../art/People'

const EXHIBITS = [
  { name: 'The prescription', detail: 'Ink on a clinic pad', Art: Prescription, caption: '“1-0-1 × 30” means one in the morning, none at noon and one at night, for 30 days. MediQora spells out the shorthand and never changes what your doctor wrote.' },
  { name: 'The blood sample', detail: 'Ferritin, 18 ng/mL', Art: Vial, caption: 'Ferritin is a protein that stores iron. This result is inside the range printed by the lab, and lower than the one before it. Both things are worth knowing.' },
  { name: 'The trend', detail: 'Three reports, one line', Art: Chart, caption: 'HbA1c reflects your average blood sugar over roughly the past three months. One reading is a moment. Three side by side show a direction.' },
  { name: 'The appointment', detail: 'Ten minutes, maybe less', Art: Stethoscope, caption: 'The question you remember on the way home. MediQora helps you write it down before you go in, next to the result that prompted it.' },
]

export function Entrance() {
  const [on, setOn] = useState(1)
  const ex = EXHIBITS[on]
  return (
    <section id="top" className="on-dark flex flex-col lg:min-h-dvh overflow-hidden bg-plum pt-24 lg:short:pt-18 text-porcelain">
      <div className="wrap text-center">
        <p className="eyebrow !text-lavender">MediQora · a museum of one</p>
        <h1 className="mt-4 text-[clamp(3rem,7.6vw,6.9rem)] lg:short:text-[5rem] leading-[0.92] tracking-[-0.022em]">Every result deserves <em className="text-coral">a caption.</em></h1>
        <p className="mx-auto mt-5 max-w-xl lg:short:mt-2 lg:short:max-w-3xl text-base text-lavender sm:text-lg">Your reports, prescriptions and test results, hung in order and labelled in plain language. Touch an exhibit.</p>
      </div>

      {/* The gallery wall */}
      <div className="relative mx-auto mt-6 w-full max-w-6xl flex-1 px-4 pb-4 sm:mt-8 md:pb-16 lg:pb-4">
        <div className="grid h-full grid-cols-2 content-end items-end gap-x-3 gap-y-4 md:grid-cols-4">
          {EXHIBITS.map(({ name, detail, Art }, i) => (
            <button key={name} type="button" aria-pressed={on === i} onClick={() => setOn(i)} className="group relative flex flex-col items-center pt-3">
              <span aria-hidden className={`spot ${on === i ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'}`} />
              <span className={`relative block h-36 w-full max-w-44 transition-[translate,opacity] duration-500 sm:h-52 lg:h-60 lg:max-w-52 lg:short:h-44 ${on === i ? '-translate-y-2' : 'opacity-75 group-hover:opacity-100'}`}><Art /></span>
              <span className="relative mt-3 block h-13 text-center">
                <span className={`block font-serif text-xl leading-tight ${on === i ? 'text-coral' : ''}`}>{name}</span>
                <span className="block text-xs text-lavender">{detail}</span>
              </span>
            </button>
          ))}
        </div>
        <motion.div aria-hidden className="pointer-events-none absolute bottom-0 -ml-4 hidden w-16 md:block lg:w-20" initial={false} animate={{ left: `${on * 25 + 21}%` }} transition={{ duration: 1.1, ease: [0.45, 0, 0.25, 1] }}>
          <Visitor className="w-full translate-y-6" />
        </motion.div>
      </div>

      {/* The floor, with the wall label */}
      <div className="bg-oat text-plum">
        <div className="wrap grid gap-4 py-6 lg:short:py-3 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-10">
          <div aria-live="polite" className="min-h-28 lg:short:min-h-20 border-l-4 border-coral pl-5">
            <p className="eyebrow">Exhibit {on + 1} of {EXHIBITS.length} · {ex.name}</p>
            <motion.p key={on} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-2 max-w-3xl font-serif text-xl leading-snug sm:text-2xl">{ex.caption}</motion.p>
          </div>
          <a href="#reading" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-plum px-6 text-sm font-semibold text-porcelain hover:bg-plum-soft">Walk through <ArrowDown size={16} /></a>
        </div>
        <p className="wrap pb-3 text-xs text-muted">All exhibits are fictional samples.</p>
      </div>
    </section>
  )
}
