import { motion } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import { useState } from 'react'
import { Anatomy, Medicines, Stethoscope, Vial, Report } from '../art/Objects'
import { Visitor } from '../art/People'

const EXHIBITS = [
  { name: 'The report', detail: 'PDF or a phone photo', feature: 'Plain-language explanation', Art: Report, caption: '“Cardiac size within normal limits” means the heart looked a normal size. MediQora keeps the report’s own words beside the explanation, so you can see where it came from.' },
  { name: 'The body', detail: 'Your history, by organ', feature: 'Medical vault and timeline', Art: Anatomy, caption: 'Liver in January, kidneys in November. Every report you add is filed to the part of you it talks about and lined up by date.' },
  { name: 'The blood sample', detail: 'Ferritin, 18 ng/mL', feature: 'Compare reports', Art: Vial, caption: 'Inside the range this lab printed, and lower than last time. MediQora shows what is new, what changed and what stayed the same.' },
  { name: 'The medicines', detail: 'What is in the strip', feature: 'Medicine research', Art: Medicines, caption: 'What a medicine is for, common side effects and precautions, with sources. It never tells you to start, stop or change one.' },
  { name: 'The appointment', detail: 'Ten minutes, maybe less', feature: 'Doctor questions', Art: Stethoscope, caption: 'The question you remember on the way home. Write it down before you go in, next to the result that prompted it.' },
]

export function Entrance() {
  const [on, setOn] = useState(0)
  const ex = EXHIBITS[on]
  return (
    <section id="top" className="on-dark flex flex-col lg:min-h-dvh overflow-hidden bg-plum pt-24 lg:short:pt-18 text-porcelain">
      <div className="wrap text-center">
        <p className="eyebrow !text-lavender">MediQora · the museum of your medical records</p>
        <h1 className="mt-4 text-[clamp(3rem,7.6vw,6.9rem)] lg:short:text-[5rem] leading-[0.92] tracking-[-0.022em]">Every result deserves <em className="text-coral">a caption.</em></h1>
        <p className="mx-auto mt-5 max-w-xl lg:short:mt-2 lg:short:max-w-3xl text-base text-lavender sm:text-lg">Lab reports, written medical reports and prescriptions, explained in plain language, compared over time and ready for your doctor. Touch an exhibit.</p>
      </div>

      {/* The gallery wall */}
      <div className="relative mx-auto mt-6 w-full max-w-7xl flex-1 px-4 pb-4 sm:mt-8 lg:pb-4">
        <div className="grid h-full grid-cols-2 content-end items-end gap-x-3 gap-y-4 md:grid-cols-5">
          {EXHIBITS.map(({ name, detail, Art }, i) => (
            <button key={name} type="button" aria-pressed={on === i} onClick={() => setOn(i)} className="group relative flex flex-col items-center pt-3 max-md:last:col-span-2">
              <span aria-hidden className={`spot ${on === i ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'}`} />
              <span className={`relative block h-36 w-full max-w-44 transition-[translate,opacity] duration-500 sm:h-52 lg:h-60 lg:max-w-52 lg:short:h-44 ${on === i ? '-translate-y-2' : 'opacity-75 group-hover:opacity-100'}`}><Art /></span>
              <span className="relative mt-3 block h-13 text-center">
                <span className={`block font-serif text-xl leading-tight ${on === i ? 'text-coral' : ''}`}>{name}</span>
                <span className="block text-xs text-lavender">{detail}</span>
              </span>
            </button>
          ))}
        </div>
        <motion.div aria-hidden className="pointer-events-none absolute bottom-0 -ml-4 hidden w-16 xl:block xl:w-20" initial={false} animate={{ left: `${on * 20 + 17}%` }} transition={{ duration: 1.1, ease: [0.45, 0, 0.25, 1] }}>
          <Visitor className="w-full translate-y-6" />
        </motion.div>
      </div>

      {/* The floor, with the wall label */}
      <div className="bg-oat text-plum">
        <div className="wrap grid gap-4 py-6 lg:short:py-3 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-10">
          <div aria-live="polite" className="min-h-28 lg:short:min-h-20 border-l-4 border-coral pl-5">
            <p className="eyebrow">Exhibit {on + 1} of {EXHIBITS.length} · {ex.feature}</p>
            <motion.p key={on} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-2 max-w-3xl font-serif text-xl leading-snug sm:text-2xl">{ex.caption}</motion.p>
          </div>
          <a href="#intake" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-plum px-6 text-sm font-semibold text-porcelain hover:bg-plum-soft">Walk through <ArrowDown size={16} /></a>
        </div>
        <p className="wrap pb-3 text-xs text-muted">All exhibits are fictional samples.</p>
      </div>
    </section>
  )
}
