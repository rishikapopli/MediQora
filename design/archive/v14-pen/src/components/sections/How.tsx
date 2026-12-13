import { motion } from 'framer-motion'

type Mark = 'circle' | 'under' | 'box'

/* The pen: one loose stroke per kind of mark, stretched to fit its words. */
const PEN: Record<Mark, string> = {
  circle: 'M96 12C40 6 4 24 6 52s48 42 100 40 90-16 88-44S150 6 72 14',
  under: 'M2 90C50 82 110 96 198 84M14 99C70 93 130 101 184 95',
  box: 'M6 16C70 8 140 12 194 8C198 36 192 62 196 90C130 96 64 90 8 94C4 66 10 40 4 10',
}

const LINES: { words: string; mark: Mark; note: string }[] = [
  { words: 'Vit. D deficiency', mark: 'circle', note: 'Your vitamin D may be low.' },
  { words: 'cannot be ruled out.', mark: 'under', note: 'They are not certain yet.' },
  { words: 'Adv: follow-up.', mark: 'box', note: 'See your doctor, and test again later.' },
]

const draw = (delay: number) => ({ initial: { pathLength: 0, opacity: 0 }, whileInView: { pathLength: 1, opacity: 1 }, viewport: { once: true, amount: 0.8 }, transition: { delay, duration: 0.8 } })

export function How() {
  return (
    <section id="how" className="relative overflow-hidden bg-porcelain py-16 lg:flex lg:min-h-[calc(100dvh-4.5rem)] lg:flex-col lg:justify-center lg:py-10">
      <div className="paper absolute inset-0 opacity-50" aria-hidden />
      <div className="wrap relative">
        <h2 className="text-center text-[clamp(1.9rem,3vw,2.8rem)] leading-tight italic">Your report says it like this. <span className="text-emph">We say it like a person.</span></h2>

        <ul className="mt-12 space-y-12 lg:mt-14 lg:space-y-14">
          {LINES.map((l, i) => {
            const flip = i === 1
            const at = i * 0.7
            return (
              <li key={l.words} className={`flex flex-col items-center gap-2 lg:gap-4 ${flip ? 'lg:flex-row-reverse' : 'lg:flex-row'} lg:justify-center`}>
                <p className="relative px-3 py-2 font-mono text-[clamp(1.45rem,4.6vw,4.2rem)] leading-tight font-medium tracking-[-0.04em] whitespace-nowrap">
                  {l.words}
                  <svg aria-hidden viewBox="0 0 200 104" preserveAspectRatio="none" className={`pointer-events-none absolute overflow-visible ${l.mark === 'circle' ? '-inset-x-[7%] -inset-y-4 h-[calc(100%+2rem)] w-[114%]' : '-inset-x-2 -inset-y-3 h-[calc(100%+1.5rem)] w-[calc(100%+1rem)]'}`} fill="none">
                    <motion.path d={PEN[l.mark]} stroke="var(--color-coral-deep)" strokeWidth="3.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" {...draw(at)} />
                  </svg>
                </p>
                <svg aria-hidden viewBox="0 0 120 50" className={`hidden h-12 w-28 shrink-0 lg:block ${flip ? '-scale-x-100' : ''}`} fill="none" stroke="var(--color-plum)" strokeWidth="2" strokeLinecap="round">
                  <motion.path d="M6 30C34 6 70 44 108 22" {...draw(at + 0.5)} />
                  <motion.path d="M97 18l13 3-6 12" {...draw(at + 0.9)} />
                </svg>
                <motion.p initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.8 }} transition={{ delay: at + 0.8, duration: 0.6 }} className={`max-w-xs text-center font-serif text-3xl leading-[1.05] text-accent italic lg:text-[2.6rem] ${flip ? 'lg:-rotate-2 lg:text-right' : 'lg:rotate-2 lg:text-left'}`}>
                  {l.note}
                </motion.p>
              </li>
            )
          })}
        </ul>

        <p className="mt-14 text-center text-sm text-muted">A sample sentence from a made-up report. MediQora explains; it does not diagnose.</p>
      </div>
    </section>
  )
}
