import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { Guide } from '../character/Guide'
import { ROWS } from './sample'

/* 1. A page being photographed. */
function Photo() {
  return (
    <div className="mx-auto w-48 rounded-t-[2rem] bg-plum-deep p-2.5 pb-0 shadow-lift">
      <div className="relative h-72 overflow-hidden rounded-t-[1.5rem] bg-plum-soft">
        <div className="absolute top-12 left-7 h-56 w-32 -rotate-6 rounded-sm bg-[linear-gradient(105deg,#fffdf9_44%,#e9e0d3_52%,#fbf8f2_60%)] p-3">
          <p className="font-serif text-lg leading-none">Blood test</p>
          {[88, 70, 80, 62, 76, 54, 68].map((w, i) => <span key={i} className={`mt-3 block h-1.5 rounded-full ${i === 3 ? 'bg-coral' : 'bg-lavender'}`} style={{ width: `${w}%` }} />)}
        </div>
        {['top-7 left-3 border-t-4 border-l-4', 'top-7 right-3 border-t-4 border-r-4', 'bottom-16 left-3 border-b-4 border-l-4', 'right-3 bottom-16 border-r-4 border-b-4'].map((c) => <span key={c} className={`absolute h-7 w-7 border-coral ${c}`} />)}
        <span className="absolute bottom-3 left-1/2 h-11 w-11 -translate-x-1/2 rounded-full border-4 border-porcelain bg-coral" />
      </div>
    </div>
  )
}

/* 2. What was read, with one doubt. */
function Check() {
  return (
    <div className="relative mx-auto w-56 pb-14">
      <div className="rounded-t-md bg-card p-4 pb-8 shadow-lift">
        <p className="font-serif text-2xl">Blood test</p>
        <ul className="mt-2 border-t-2 border-plum text-sm">
          {ROWS.map((r) => (
            <li key={r.name} className="flex justify-between border-b border-rule py-2.5">
              <span>{r.name}</span>
              <span className={r.name === 'Ferritin' ? 'rounded border-2 border-dashed border-emph px-1.5' : 'tnum'}>{r.name === 'Ferritin' ? `${r.value}?` : r.value}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="absolute -right-2 bottom-3 rotate-2 rounded-2xl rounded-tr-none bg-coral px-4 py-3 text-sm font-semibold shadow-lift">Is this 22? Please check.</p>
    </div>
  )
}

/* 3. One line, joined to its meaning. */
function Plain() {
  return (
    <div className="mx-auto w-56 pb-8">
      <div className="rounded-md bg-card p-4 shadow-lift">
        <p className="text-[0.65rem] tracking-[0.18em] text-muted uppercase">From your report</p>
        <p className="mt-2 flex items-baseline justify-between rounded-lg bg-blush px-3 py-2">
          <span className="font-semibold">Vitamin D</span>
          <span className="font-serif text-4xl">18</span>
        </p>
        <p className="mt-1 text-right text-xs text-muted">lab range 30–100</p>
      </div>
      <span className="mx-auto block h-9 w-[3px] bg-coral" />
      <p className="rounded-2xl bg-card p-5 font-serif text-2xl leading-snug shadow-lift">This is below the range your lab printed.</p>
    </div>
  )
}

/* 4. The guide, and the question to take along. */
function Ask() {
  return (
    <div className="relative mx-auto w-60">
      <Guide pose="listen" viewBox="70 20 240 300" overflow="hidden" className="block w-full" aria-hidden />
      <div className="relative -mt-12 mb-6 -rotate-3 bg-coral p-4 text-center shadow-lift">
        <p className="text-[0.65rem] font-semibold tracking-[0.2em] uppercase">Ask on Tuesday</p>
        <p className="mt-1 font-serif text-2xl leading-snug">Should we check my vitamin D again?</p>
      </div>
    </div>
  )
}

const STEPS: { when: string; title: string; body: string; wall: string; art: ReactNode }[] = [
  { when: 'First', title: 'Add the page', body: 'A photo or a file, even creased or tilted.', wall: 'bg-lavender', art: <Photo /> },
  { when: 'Then', title: 'Check what was read', body: 'Anything unclear is asked, not guessed.', wall: 'bg-[#f6d8c9]', art: <Check /> },
  { when: 'Next', title: 'Read it plainly', body: 'Each explanation stays joined to its line.', wall: 'bg-oat', art: <Plain /> },
  { when: 'Last', title: 'Take your questions', body: 'One page to carry into the room.', wall: 'bg-plum', art: <Ask /> },
]

export function How() {
  return (
    <section id="how" className="bg-porcelain py-16 lg:py-10">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="max-w-3xl text-[clamp(2.8rem,5.4vw,5rem)] leading-[0.96] tracking-[-0.02em]">One page, from <em className="text-emph">photo to question.</em></h2>
          <p className="max-w-xs text-lg leading-snug text-soft">The same sample blood test, followed through four steps.</p>
        </div>

        <ol className="relative mt-8 grid gap-x-5 gap-y-12 md:grid-cols-2 xl:grid-cols-4">
          {STEPS.map((s, i) => (
            <motion.li key={s.title} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }} transition={{ delay: i * 0.12, duration: 0.55 }} className="mx-auto flex w-full max-w-sm flex-col">
              <div className={`flex h-[25rem] flex-col justify-end overflow-hidden rounded-t-full rounded-b-3xl ${s.wall}`}>{s.art}</div>
              <div className="mt-5 px-1">
                <p className="flex items-center gap-3 font-serif text-2xl text-emph italic">{s.when}<span aria-hidden className="h-px flex-1 bg-coral-deep/60" /></p>
                <h3 className="mt-1 text-3xl leading-tight">{s.title}</h3>
                <p className="mt-2 leading-snug text-soft">{s.body}</p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  )
}
