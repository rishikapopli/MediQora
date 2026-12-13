import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { CHAPTERS } from '../hero/chapters'
import { Scene } from '../hero/Scene'
import type { PanelId } from './Panels'

export function Hero({ onOpen }: { onOpen: (p: PanelId) => void }) {
  const [on, setOn] = useState(0)
  const [touched, setTouched] = useState(false)
  const still = useReducedMotion()
  const pick = (i: number) => {
    setTouched(true)
    setOn(i)
  }

  // Tells the story on its own until the visitor takes over.
  useEffect(() => {
    if (still || touched) return
    const t = setInterval(() => setOn((v) => (v + 1) % CHAPTERS.length), 4500)
    return () => clearInterval(t)
  }, [still, touched])

  return (
    <section id="top" className="hero-wall relative overflow-hidden pt-20 lg:h-[max(100dvh,42rem)]">
      <div className="paper absolute inset-0 opacity-60" aria-hidden />

      {/* words */}
      <div className="wrap hero-words relative z-10 pt-8 lg:flex lg:h-full lg:items-center lg:pt-0">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="lg:w-[29rem] xl:w-[35rem]">
          <h1>
            <span className="block text-[clamp(3.3rem,5.8vw,6.6rem)] lg:short:text-[clamp(3.2rem,5.2vw,4.8rem)] leading-[0.94] tracking-[-0.025em]">
              Your reports have a <em className="text-emph">story.</em>
            </span>
            <span className="mt-3 block text-[clamp(1.9rem,2.9vw,3rem)] leading-tight italic">Let’s understand it.</span>
          </h1>
          <p className="mt-5 max-w-md text-[1.05rem] leading-relaxed text-soft lg:short:mt-3 lg:short:text-[0.95rem]">Turn complex medical reports, lab results and clinical notes into clear explanations, meaningful insights and better questions for your next doctor visit.</p>
          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3 lg:short:mt-5">
            <button type="button" onClick={() => onOpen('start')} className="group inline-flex min-h-13 items-center gap-3 rounded-full bg-plum px-8 text-sm font-semibold text-porcelain hover:bg-plum-soft">Get started <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" /></button>
            <a href="#how" className="inline-flex min-h-11 items-center text-sm font-semibold underline decoration-plum/30 decoration-2 underline-offset-8 hover:decoration-plum">See how it works</a>
          </div>
          <dl className="mt-9 grid lg:max-xl:hidden max-w-lg grid-cols-3 border-t border-plum/25 pt-4 lg:short:mt-4 lg:short:pt-3">
            {[['Add', 'A photo or PDF of a report'], ['Read', 'English, हिन्दी or ਪੰਜਾਬੀ'], ['Carry', 'One page of questions']].map(([k, v]) => (
              <div key={k} className="pr-3">
                <dt className="font-serif text-2xl text-emph italic lg:short:text-xl">{k}</dt>
                <dd className="mt-1 text-sm leading-snug text-soft lg:short:text-xs">{v}</dd>
              </div>
            ))}
          </dl>
        </motion.div>
      </div>

      {/* the scene, standing on the floor of the screen */}
      <div className="hero-scene relative mx-auto mt-6 max-lg:w-full max-lg:max-w-xl max-lg:px-3 lg:absolute lg:right-2 lg:bottom-0 lg:mt-0">
        <Scene on={on} pick={pick} />
      </div>

      {/* the four chapters, on the desk */}
      <div className="hero-chapters on-dark relative z-10 bg-plum text-porcelain lg:absolute lg:bottom-0 lg:bg-transparent">
        <div className="wrap flex h-full flex-col justify-center py-5 lg:!max-w-none lg:!px-0 lg:py-0 lg:max-xl:pt-3">
          <div className="flex gap-2" role="group" aria-label="The story of one report">
            {CHAPTERS.map((c, i) => (
              <button key={c.title} type="button" aria-pressed={on === i} onClick={() => pick(i)} className="group flex min-h-11 flex-1 flex-col justify-start text-left lg:max-xl:whitespace-nowrap">
                <span className={`block h-[3px] rounded-full transition-colors ${on === i ? 'bg-coral' : 'bg-porcelain/20 group-hover:bg-porcelain/45'}`} />
                <span className={`mt-2 block text-xs leading-tight font-semibold ${on === i ? 'text-porcelain' : 'text-porcelain/55'}`}>{c.title}</span>
              </button>
            ))}
          </div>
          <p aria-live="polite" className="mt-2 min-h-12 font-serif text-lg leading-snug text-lavender lg:max-xl:mt-0 lg:max-xl:min-h-11 lg:max-xl:text-base">{CHAPTERS[on].line}</p>
          <p className="text-[0.7rem] text-porcelain/50">Sample data. MediQora explains; it does not diagnose.</p>
        </div>
      </div>
    </section>
  )
}
