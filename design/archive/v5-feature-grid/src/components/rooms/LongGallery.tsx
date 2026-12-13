import { motion } from 'framer-motion'
import { useState } from 'react'
import { RoomHead } from './RoomHead'

const DATES = ['Nov 2025', 'Mar 2026', 'Jul 2026', 'Nov 2026']
const TESTS = [
  { name: 'Ferritin', unit: 'ng/mL', values: [41, 27, 22, 18], limit: 13, limitName: 'lab’s lower limit', top: 48, note: 'Still inside the lab’s range each time, but lower at every visit. A single report would not show you that.' },
  { name: 'Vitamin D', unit: 'ng/mL', values: [19, 24, 31, 34], limit: 30, limitName: 'lab’s lower limit', top: 40, note: 'Rose across four reports and has been inside the lab’s range since July.' },
  { name: 'HbA1c', unit: '%', values: [5.9, 5.7, 5.5, 5.4], limit: 5.6, limitName: 'lab’s upper limit', top: 7, note: 'Came down across four reports and has been inside the lab’s range since July.' },
]

const SINCE = [
  ['New', '“A small calculus cannot be excluded.”', 'Appears first in November. The report is not certain, and neither are we.'],
  ['Unchanged', '“Grade I fatty changes in liver.”', 'Same wording in January and November.'],
  ['No longer mentioned', '“Mild splenomegaly.”', 'In January, not in November. That is not the same as resolved.'],
  ['Missing context', '“Compared with prior study of 2024.”', 'That 2024 report is not in your vault. Add it if you have it.'],
]

export function LongGallery() {
  const [on, setOn] = useState(0)
  const t = TESTS[on]
  const change = Math.round(((t.values[3] - t.values[0]) / t.values[0]) * 100)
  return (
    <section id="gallery" className="bg-lavender py-24 lg:py-32">
      <div className="wrap">
        <RoomHead no="Room 3" room="The long gallery" title={<>Hung <em>in order.</em></>}>
          Your history, date by date. Pick a test and watch how it moved between one report and the next.
        </RoomHead>

        <div className="mt-12 flex flex-wrap gap-3">
          {TESTS.map((x, i) => (
            <button key={x.name} type="button" aria-pressed={on === i} onClick={() => setOn(i)} className={`min-h-11 rounded-full border border-plum px-5 text-sm font-semibold ${on === i ? 'bg-plum text-porcelain' : 'hover:bg-porcelain'}`}>{x.name}</button>
          ))}
        </div>

        <ol className="rail mt-12 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-10">
          {t.values.map((v, i) => (
            <li key={DATES[i]} className="text-center">
              <div className="mx-auto max-w-52 border-[8px] border-plum bg-porcelain px-4 pt-6 pb-4 shadow-lift">
                <div className="relative mx-auto h-48 w-16 overflow-hidden rounded-b-full border-2 border-t-0 border-plum/40 sm:h-60">
                  <motion.div className="absolute inset-x-0 bottom-0 bg-[#8e2f3c]" initial={false} animate={{ height: `${(v / t.top) * 100}%` }} transition={{ duration: 0.8, delay: i * 0.08 }} />
                  <motion.div className="absolute inset-x-0 border-t-2 border-dashed border-plum mix-blend-multiply" initial={false} animate={{ bottom: `${(t.limit / t.top) * 100}%` }} />
                </div>
                <p className="mt-4 font-serif text-4xl tnum">{v}</p>
                <p className="text-xs text-muted">{t.unit}</p>
              </div>
              <p className="plate mx-auto mt-4 border-plum/30 bg-porcelain">{DATES[i]}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-center text-sm">The dashed line on each tube is the {t.limitName}: {t.limit} {t.unit}. Sample figures.</p>

        <div aria-live="polite" className="mt-12 grid gap-4 border-t-2 border-plum pt-8 md:grid-cols-[auto_1fr] md:items-baseline md:gap-12">
          <p className="font-serif text-6xl italic tnum">{change > 0 ? '+' : '−'}{Math.abs(change)}%</p>
          <p className="max-w-2xl font-serif text-2xl leading-snug sm:text-3xl">{t.name}, {DATES[0]} to {DATES[3]}. {t.note}</p>
        </div>

        <h3 className="mt-16 text-4xl">Written findings are compared too, sentence by sentence.</h3>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SINCE.map(([tag, line, note]) => (
            <li key={tag} className="border-t-8 border-plum bg-porcelain p-5">
              <p className="eyebrow !text-plum">{tag}</p>
              <p className="mt-3 font-serif text-2xl leading-snug">{line}</p>
              <p className="mt-3 text-sm text-soft">{note}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
