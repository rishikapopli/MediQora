import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { Camera, FileText, Mail, MessageCircle, NotebookPen, type LucideIcon } from 'lucide-react'
import { useRef } from 'react'
import { SectionHeading } from '../ui/SectionHeading'

const FRAGMENTS: { icon: LucideIcon; name: string; where: string; x: number; y: number; r: number }[] = [
  { icon: MessageCircle, name: 'report_final(2).pdf', where: 'A chat thread, March 2025', x: -38, y: 26, r: -7 },
  { icon: Camera, name: 'IMG_4471.jpg', where: 'Camera roll, between holiday photos', x: 44, y: -8, r: 6 },
  { icon: FileText, name: 'Thyroid profile, printed', where: 'A folder in a drawer', x: -20, y: -18, r: 4 },
  { icon: Mail, name: 'Your reports are ready', where: 'Inbox, never opened', x: 34, y: 14, r: -5 },
  { icon: NotebookPen, name: '“Ask about tiredness”', where: 'A note you half remember', x: -30, y: -30, r: 8 },
]

function Fragment({ f, i, p }: { f: (typeof FRAGMENTS)[number]; i: number; p: MotionValue<number> }) {
  const x = useTransform(p, [0, 1], [`${f.x * 0.55}%`, '0%'])
  const y = useTransform(p, [0, 1], [f.y, 0])
  const rotate = useTransform(p, [0, 1], [f.r, 0])
  const Icon = f.icon
  return (
    <motion.li style={{ x, y, rotate, zIndex: i }} className="relative mx-auto flex w-[84%] sm:w-[68%] items-center gap-4 rounded-lg border border-rule bg-sheet px-4 py-3.5 shadow-sheet">
      <Icon size={20} className="shrink-0 text-teal" />
      <span className="min-w-0">
        <span className="block truncate font-mono text-sm">{f.name}</span>
        <span className="block text-xs text-moss">{f.where}</span>
      </span>
    </motion.li>
  )
}

export function Problem() {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'center 0.45'] })
  const settled = useTransform(scrollYProgress, (v) => (reduced ? 1 : v))
  return (
    <section className="border-t border-rule py-24 lg:py-32">
      <div className="wrap grid items-center gap-16 lg:grid-cols-2">
        <div>
          <SectionHeading label="The problem" title={<>Your history is real. It is just <em>everywhere</em>.</>}>
            Results arrive from different labs, in different layouts, full of abbreviations. Then a short appointment asks you to remember all of it.
          </SectionHeading>
          <dl className="mt-10 max-w-lg divide-y divide-rule border-y border-rule">
            {[
              ['Scattered', 'Paper, photos, inboxes and chats, with no single order.'],
              ['Untranslated', 'TSH, SGPT, HDL: printed for clinicians, handed to you.'],
              ['Hard to compare', 'Labs can use different methods, units and reference ranges.'],
            ].map(([term, text]) => (
              <div key={term} className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr]">
                <dt className="font-serif text-xl italic">{term}</dt>
                <dd className="text-ink-soft">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div ref={ref} className="relative overflow-x-clip py-10">
          <motion.div aria-hidden style={{ scaleY: settled }} className="absolute inset-y-0 left-1/2 w-px origin-top bg-ink/30" />
          <ul className="relative space-y-4" aria-label="Places health information gets lost">
            {FRAGMENTS.map((f, i) => (
              <Fragment key={f.name} f={f} i={i} p={settled} />
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
