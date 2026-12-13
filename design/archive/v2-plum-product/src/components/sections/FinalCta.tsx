import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useRef } from 'react'
import { Bloom, Sprig } from '../ui/Art'
import { Button } from '../ui/Button'
import { Reveal } from '../ui/Reveal'
import type { PanelId } from './Panels'

export function FinalCta({ onOpen }: { onOpen: (p: PanelId) => void }) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const still = useReducedMotion()
  const rise = useTransform(scrollYProgress, [0, 1], [still ? 0 : 140, 0])
  return (
    <section ref={ref} className="relative overflow-hidden bg-coral text-center text-plum-deep">
      <div aria-hidden className="paper absolute inset-0" />
      {/* A sunrise of paper shapes, with leaves either side. */}
      <motion.div aria-hidden style={{ y: rise }} className="absolute inset-x-0 bottom-0">
        <div className="absolute bottom-0 left-1/2 h-[26rem] w-[min(68rem,150vw)] -translate-x-1/2 rounded-t-full bg-blush" />
        <div className="absolute bottom-0 left-1/2 h-64 w-[min(42rem,110vw)] -translate-x-1/2 rounded-t-full bg-porcelain" />
      </motion.div>
      <Sprig className="absolute -bottom-6 left-[2%] h-72 w-44 -rotate-[14deg] text-plum sm:h-96 sm:w-60" leaf="var(--color-plum)" />
      <Sprig className="absolute right-[2%] -bottom-6 hidden h-80 w-52 rotate-[16deg] -scale-x-100 text-plum sm:block" leaf="var(--color-lavender)" />
      <Bloom className="drift absolute top-16 right-[14%] h-16 w-16 text-porcelain sm:h-24 sm:w-24" />
      <Reveal className="wrap relative pt-28 pb-44 lg:pt-40 lg:pb-52">
        <h2 className="text-[clamp(3.4rem,9vw,8rem)] leading-[0.94] tracking-[-0.02em]">Your health<br />deserves <em>clarity.</em></h2>
        <p className="mx-auto mt-8 max-w-md text-lg">Bring your medical information together and take a more informed approach to your healthcare journey.</p>
        <Button className="mt-9" onClick={() => onOpen('start')}>Get started with MediQora <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" /></Button>
      </Reveal>
    </section>
  )
}
