import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'

const ROWS: { test: string; value?: string; plain: string; flag?: boolean }[] = [
  { test: '25-OH Vitamin D', value: '18 ng/mL', plain: 'Your vitamin D is below this lab’s range.', flag: true },
  { test: 'Haemoglobin', value: '12.6 g/dL', plain: 'What carries oxygen is inside the range.' },
  { test: 'S. Ferritin', value: '22 ng/mL', plain: 'Your iron store is inside, but lower than March.' },
  { test: 'TSH', value: '2.1 mIU/L', plain: 'Your thyroid signal is inside the range.' },
  { test: 'Vit. D deficiency cannot be ruled out.', plain: 'They are not certain. It may be running low.' },
  { test: 'Adv: clinical correlation and follow-up.', plain: 'Show your doctor, and test again later.' },
]
const STEPS = [
  ['Add your report', 'A photo or a PDF.'],
  ['Check what was read', 'Correct anything unclear.'],
  ['Read it in plain words', 'In the language you prefer.'],
  ['Take your questions', 'One page for your doctor.'],
]

export function How() {
  const [on, setOn] = useState(0)
  const [touched, setTouched] = useState(false)
  const still = useReducedMotion()
  const pick = (i: number) => {
    setTouched(true)
    setOn(i)
  }

  // Reads down the page by itself until someone takes over.
  useEffect(() => {
    if (still || touched) return
    const t = setInterval(() => setOn((v) => (v + 1) % ROWS.length), 2800)
    return () => clearInterval(t)
  }, [still, touched])

  return (
    <section id="how" className="relative overflow-hidden bg-porcelain py-16 lg:py-24">
      <div className="wrap">
        <ol className="relative grid gap-8 sm:grid-cols-2 lg:grid-cols-4" aria-label="How it works">
          {STEPS.map(([head, text], i) => (
            <li key={head} className={`relative ${i % 2 ? 'lg:mt-12' : ''}`}>
              <span className="grid h-16 w-16 place-items-center rounded-[1.4rem_1.4rem_1.4rem_0.3rem] bg-lavender font-serif text-4xl italic">{i + 1}</span>
              <h3 className="mt-4 text-3xl leading-tight">{head}</h3>
              <p className="mt-1 text-soft">{text}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="wrap mt-16 grid items-center gap-12 border-t border-rule pt-16 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <div>
          <h2 className="text-[clamp(2.8rem,5vw,4.8rem)] leading-[0.98] tracking-[-0.02em]">Line by line, <em className="text-emph">it makes sense.</em></h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-soft">Point at any line of this sample report to read it the way a person would say it.</p>
        </div>

        <div className="relative mx-auto w-full max-w-xl">
          <span aria-hidden className="absolute inset-x-[-0.75rem] top-[-1.5rem] bottom-[-0.75rem] rounded-t-[6rem] rounded-b-3xl bg-lavender sm:inset-x-[-1.5rem] sm:bottom-[-1.5rem]" />

          <article className="relative rounded-lg bg-card p-3 shadow-lift sm:p-5">
            <header className="flex items-end justify-between border-b-2 border-plum px-3 pb-3">
              <h3 className="text-3xl">Blood test</h3>
              <span className="text-[0.65rem] tracking-[0.18em] text-muted uppercase">Sample · 14 Nov</span>
            </header>
            <ul>
              {ROWS.map((r, i) => (
                <li key={r.test} className="border-b border-rule last:border-0">
                  <button type="button" aria-pressed={on === i} onMouseEnter={() => pick(i)} onFocus={() => pick(i)} onClick={() => pick(i)} className="relative flex h-[4.5rem] w-full lg:h-[4.1rem] flex-col justify-center px-3 text-left">
                    {on === i && <motion.span layoutId="line" aria-hidden className="absolute inset-x-0 inset-y-1 rounded-lg bg-blush" transition={{ type: 'spring', stiffness: 260, damping: 28 }} />}
                    <span className={`relative flex w-full justify-between gap-3 font-mono transition-all ${on === i ? 'text-[0.65rem] text-soft' : 'text-xs text-plum sm:text-sm'}`}>
                      <span>{r.test}</span>
                      {r.value && <span className="whitespace-nowrap">{r.value}</span>}
                    </span>
                    {on === i && <span className="fade-in relative mt-0.5 font-serif text-lg leading-[1.1] sm:text-2xl">{r.plain}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  )
}
