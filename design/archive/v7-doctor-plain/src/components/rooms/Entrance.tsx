import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDown, ArrowRight } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Doctor } from '../art/People'
import { Calendar, Keepsake, Stethoscope } from '../art/Things'

type Part = 'doctor' | 'report' | 'scope' | 'story' | 'words' | 'private'

const CAPTIONS: Record<Part, string> = {
  doctor: 'Walk into your visit with your questions already written down.',
  report: 'Your report, rewritten in words you would actually use.',
  scope: 'What your doctor said, kept where you can find it again.',
  story: 'Every paper in date order, so you can see what changed.',
  words: 'Read it or hear it in English, Hindi or Punjabi.',
  private: 'We are building it to keep your name apart from your papers.',
}

export function Entrance() {
  const [on, setOn] = useState<Part>('report')
  const piece = (id: Part, label: string, className: string, delay: number, children: ReactNode) => (
    <motion.button
      type="button" aria-label={`${label}: ${CAPTIONS[id]}`} aria-pressed={on === id}
      onClick={() => setOn(id)} onMouseEnter={() => setOn(id)}
      initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.7 }} whileHover={{ scale: 1.05 }}
      className={`absolute ${className}`}
    >
      {children}
    </motion.button>
  )
  const card = (id: Part) => `block rounded-2xl bg-card shadow-lift transition-shadow ${on === id ? 'ring-2 ring-coral' : ''}`

  return (
    <section id="top" className="flex items-center overflow-hidden bg-blush pt-24 pb-10 lg:min-h-dvh">
      <div className="wrap grid items-center gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-6">
        <div>
          <h1 className="text-[clamp(3.2rem,6.4vw,6.2rem)] leading-[0.94] tracking-[-0.022em]">Every result deserves <em className="text-emph">a caption.</em></h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-soft">The papers about your health, gathered in one place and explained in words you would actually use.</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href="#papers" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-plum px-7 text-sm font-semibold text-porcelain hover:bg-plum-soft">See how it works <ArrowRight size={16} /></a>
            <a href="#private" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-plum/40 px-6 text-sm font-semibold hover:border-plum">Your privacy <ArrowDown size={16} /></a>
          </div>
        </div>

        {/* The scene: a doctor and the small things around a visit */}
        <div>
          <div className="relative mx-auto aspect-[10/9] w-full max-w-[38rem]">
            <div aria-hidden className="absolute inset-x-[12%] top-[6%] bottom-0 rounded-t-full bg-lavender" />
            {piece('doctor', 'Doctor', 'bottom-0 left-[22%] w-[56%]', 0.1, <Doctor className="block w-full" />)}
            {piece('report', 'Report', 'top-[36%] left-0 w-[33%] -rotate-6', 0.3, (
              <span className={`${card('report')} p-[8%] text-left`}>
                <span className="block font-serif text-base sm:text-2xl">Your report</span>
                <span className="mt-2 block h-1.5 w-full rounded-full bg-lilac sm:h-2" />
                <span className="mt-2 block h-1.5 w-4/5 rounded-full bg-lilac sm:h-2" />
                <span className="mt-2 block rounded-lg bg-blush px-2 py-1.5 text-[0.65rem] leading-snug font-semibold sm:text-sm">Nothing here looks unusual.</span>
              </span>
            ))}
            {piece('scope', 'Stethoscope', 'top-[1%] right-[2%] w-[25%] rotate-12', 0.45, <span className="block aspect-[20/23]"><Stethoscope /></span>)}
            {piece('words', 'Languages', 'top-[5%] left-[5%]', 0.6, (
              <span className={`${card('words')} !rounded-bl-none px-3 py-2 text-sm font-semibold sm:px-5 sm:py-3 sm:text-xl`}>hello · नमस्ते</span>
            ))}
            {piece('story', 'History', 'right-0 bottom-[20%] w-[20%] rotate-6', 0.75, <span className={`${card('story')} aspect-[20/23] p-1`}><Calendar /></span>)}
            {piece('private', 'Privacy', 'bottom-[1%] left-[3%] w-[17%] -rotate-3', 0.9, <span className={`${card('private')} aspect-square p-1`}><Keepsake /></span>)}
          </div>
          <div aria-live="polite" className="mx-auto mt-4 min-h-16 max-w-md text-center">
            <AnimatePresence mode="wait">
              <motion.p key={on} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="font-serif text-2xl leading-snug">{CAPTIONS[on]}</motion.p>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
