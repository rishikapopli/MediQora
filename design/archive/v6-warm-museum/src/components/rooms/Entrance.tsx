import { motion } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import { useState } from 'react'
import { Visitor } from '../art/People'
import { Bubbles, Calendar, Envelope, Keepsake, Note } from '../art/Things'

const EXHIBITS = [
  { name: 'Your papers', detail: 'A file or a photo', Art: Envelope, caption: 'The envelope from the clinic, the photo on your phone, the file in your email. Bring them all to one place.' },
  { name: 'Your words', detail: 'English, Hindi, Punjabi', Art: Bubbles, caption: 'Every line explained the way a patient friend would say it, in the language you think in. Read it or hear it.' },
  { name: 'Your story', detail: 'Then and now', Art: Calendar, caption: 'Everything in date order, so you can see what is new, what has changed and what has stayed the same.' },
  { name: 'Your questions', detail: 'For your next visit', Art: Note, caption: 'The thing you only remember on the way home. Write it down before you go in.' },
  { name: 'Yours alone', detail: 'Private by design', Art: Keepsake, caption: 'Your name and number have no business travelling with your papers. We are building MediQora to keep them apart.' },
]

export function Entrance() {
  const [on, setOn] = useState(1)
  const ex = EXHIBITS[on]
  return (
    <section id="top" className="flex flex-col overflow-hidden bg-blush pt-24 lg:min-h-dvh lg:short:pt-18">
      <div className="wrap text-center">
        <h1 className="mt-2 text-[clamp(3rem,7.4vw,6.6rem)] leading-[0.92] tracking-[-0.022em] lg:short:text-[5rem]">Every result deserves <em className="text-emph">a caption.</em></h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-soft lg:short:mt-2">The papers about your health, gathered together and explained in words you would actually use.</p>
      </div>

      <div className="relative mx-auto mt-4 w-full max-w-7xl flex-1 px-4">
        <div className="grid h-full grid-cols-2 content-end items-end gap-x-3 gap-y-4 pb-4 md:grid-cols-5">
          {EXHIBITS.map(({ name, detail, Art }, i) => (
            <button key={name} type="button" aria-pressed={on === i} onClick={() => setOn(i)} className="group flex flex-col items-center max-md:last:col-span-2">
              <span className={`relative block w-full max-w-52 rounded-t-full px-3 pt-6 transition-[background-color,translate] duration-500 ${on === i ? '-translate-y-2 bg-porcelain' : 'hover:bg-porcelain/60'}`}>
                <span className="block h-36 sm:h-48 lg:h-56 lg:short:h-40"><Art /></span>
              </span>
              <span className="mt-2 block text-center">
                <span className={`block font-serif text-2xl leading-tight ${on === i ? 'text-emph' : ''}`}>{name}</span>
                <span className="block text-sm text-soft">{detail}</span>
              </span>
            </button>
          ))}
        </div>
        <motion.div aria-hidden className="pointer-events-none absolute bottom-0 -ml-2 hidden w-16 xl:block" initial={false} animate={{ left: `${on * 20 + 17}%` }} transition={{ duration: 1.1, ease: [0.45, 0, 0.25, 1] }}>
          <Visitor className="w-full translate-y-8" />
        </motion.div>
      </div>

      <div className="bg-porcelain">
        <div className="wrap grid gap-4 py-6 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-10 lg:short:py-4">
          <p aria-live="polite" className="min-h-20 max-w-3xl border-l-4 border-coral pl-5 font-serif text-2xl leading-snug">
            <motion.span key={on} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="block">{ex.caption}</motion.span>
          </p>
          <a href="#papers" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-plum px-6 text-sm font-semibold text-porcelain hover:bg-plum-soft">Walk through <ArrowDown size={16} /></a>
        </div>
      </div>
    </section>
  )
}
