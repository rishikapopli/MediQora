import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { CHAPTERS } from '../hero/chapters'
import { Stage } from '../hero/Stage'

export function Hero() {
  const [on, setOn] = useState(0)
  const [touched, setTouched] = useState(false)
  const still = useReducedMotion()

  // Walks through the four stages on its own until the visitor takes over.
  useEffect(() => {
    if (still || touched) return
    const t = setInterval(() => setOn((v) => (v + 1) % CHAPTERS.length), 4500)
    return () => clearInterval(t)
  }, [still, touched])

  return (
    <section id="top" className="hero-wall relative flex flex-col overflow-hidden pt-20 lg:min-h-[max(100dvh,44rem)]">
      <div className="paper absolute inset-0 opacity-60" aria-hidden />

      <div className="wrap relative grid flex-1 items-center gap-10 py-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-4 lg:py-3">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          <h1 className="text-[clamp(3.3rem,13vw,4.6rem)] lg:text-[clamp(3.6rem,5.7vw,6.2rem)] leading-[0.94] tracking-[-0.028em]">
            <span className="block">Your health.</span>
            <em className="block text-emph">Better understood.</em>
          </h1>
          <p className="mt-6 max-w-[26rem] text-lg leading-relaxed text-soft">See what your medical report says in everyday words, and walk into your next visit knowing what to ask.</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
            <a href="#/start" className="group inline-flex min-h-13 items-center gap-3 rounded-full bg-plum px-8 text-sm font-semibold text-porcelain shadow-lift transition-[background-color,translate] duration-300 hover:-translate-y-0.5 hover:bg-plum-soft">Get started <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" /></a>
            <a href="#how" className="inline-flex min-h-11 items-center text-sm font-semibold underline decoration-coral-deep decoration-2 underline-offset-8 transition-[text-underline-offset] duration-300 hover:underline-offset-[0.7rem]">See how it works</a>
          </div>
          <p className="mt-10 flex max-w-md flex-wrap gap-x-5 gap-y-1 border-t border-plum/20 pt-4 text-sm text-soft">
            <span>English, हिन्दी and ਪੰਜਾਬੀ</span>
            <span>Explains, never diagnoses</span>
          </p>
        </motion.div>

        <Stage on={on} />
      </div>

      {/* the journey, flowing out of the picture */}
      <div className="on-dark relative text-porcelain">
        <svg aria-hidden viewBox="0 0 1440 60" preserveAspectRatio="none" className="block h-9 w-full lg:h-12">
          <path d="M0 34C220 2 420 8 640 28s420 34 800-18V60H0Z" fill="var(--color-plum)" />
        </svg>
        <div className="-mt-px bg-plum pb-4">
          <ol className="wrap grid grid-cols-2 gap-x-6 gap-y-4 lg:grid-cols-4" aria-label="From your report to your visit">
            {CHAPTERS.map((c, i) => (
              <li key={c.title}>
                <button type="button" aria-pressed={on === i} onClick={() => (setTouched(true), setOn(i))} className="group flex h-full w-full flex-col justify-start text-left">
                  <span className={`block h-[3px] rounded-full transition-colors duration-500 ${on === i ? 'bg-coral' : 'bg-porcelain/20 group-hover:bg-porcelain/45'}`} />
                  <span className="mt-2 flex items-baseline gap-2.5">
                    <span className="font-serif text-xl text-coral italic">{i + 1}</span>
                    <span className="font-serif text-2xl">{c.title}</span>
                  </span>
                  <span className={`mt-0.5 block text-sm leading-snug transition-colors ${on === i ? 'text-lavender' : 'text-porcelain/55'}`}>{c.line}</span>
                </button>
              </li>
            ))}
          </ol>
          <p className="wrap mt-3 text-[0.7rem] text-porcelain/55">Everything in this picture is sample data.</p>
        </div>
      </div>
    </section>
  )
}
