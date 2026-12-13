import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { useRef } from 'react'
import { Reveal } from '../ui/Reveal'

const LINE = 'MediQora keeps your reports as they were written, then adds what was missing: plain language, the passage of time, trustworthy sources and a way to prepare.'
const WORDS = LINE.split(' ')

function Word({ word, i, p }: { word: string; i: number; p: MotionValue<number> }) {
  const opacity = useTransform(p, [i / WORDS.length, (i + 1) / WORDS.length], [0.22, 1])
  return <motion.span style={{ opacity }}>{word} </motion.span>
}

const PRINCIPLES = [
  ['Every number keeps its source', 'Tap a value to see the line of the original report it came from.'],
  ['You confirm before it counts', 'Text read from a scan can be wrong, so you check it against the page first.'],
  ['It explains. It does not diagnose.', 'What changed and what a term means, never what condition you have or what to take.'],
]

export function Approach() {
  const ref = useRef<HTMLParagraphElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.5'] })
  const p = useTransform(scrollYProgress, (v) => (reduced ? 1 : v))
  return (
    <section className="bg-mist py-24 lg:py-36">
      <div className="wrap">
        <p className="eyebrow mb-8">The MediQora approach</p>
        <p ref={ref} className="max-w-5xl font-serif text-[clamp(1.9rem,4.4vw,3.5rem)] leading-[1.18] tracking-tight">
          {WORDS.map((w, i) => (
            <Word key={i} word={w} i={i} p={p} />
          ))}
        </p>
        <div className="mt-16 grid gap-10 md:grid-cols-3">
          {PRINCIPLES.map(([title, text], i) => (
            <Reveal key={title} delay={i * 0.1} className="border-t border-ink pt-5">
              <p className="font-mono text-xs text-teal">{`0${i + 1}`}</p>
              <h3 className="mt-3 text-2xl leading-tight">{title}</h3>
              <p className="mt-3 text-ink-soft">{text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
