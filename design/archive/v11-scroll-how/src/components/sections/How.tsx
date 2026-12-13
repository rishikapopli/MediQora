import { motion, useInView } from 'framer-motion'
import { Camera } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Guide, type Pose } from '../character/Guide'
import { ROWS } from './sample'

const STEPS: { title: string; body: string; says: string; pose: Pose }[] = [
  { title: 'Add the page', body: 'A photo or a file. It can be creased, tilted or taken on the kitchen table.', says: 'Any angle is fine.', pose: 'show' },
  { title: 'Check what was read', body: 'MediQora reads the words and numbers, and asks you about anything it could not make out.', says: 'Is this 22? Please check.', pose: 'note' },
  { title: 'Read it in plain words', body: 'Each explanation stays joined to the line it came from, so you can see what it is talking about.', says: 'This line is the one to talk about.', pose: 'explain' },
  { title: 'Take your questions along', body: 'Pick what you want to ask. It fits on one page you can carry into the room.', says: 'I am ready when you are.', pose: 'listen' },
]

/** The same sheet of paper, four times over. */
function Sheet({ stage }: { stage: number }) {
  const s = STEPS[stage]
  return (
    <div className="relative mx-auto w-full max-w-[36rem] px-4 pt-14 pb-40 sm:px-6">
      {/* the same window and desk as the first screen */}
      <span aria-hidden className="absolute inset-x-0 top-0 bottom-10 rounded-t-full bg-lavender" />
      <span aria-hidden className="absolute inset-x-[-0.5rem] bottom-0 h-28 rounded-2xl bg-plum" />

      <div className="relative mx-auto w-[80%]">
        {stage === 0 && ['-top-3 -left-3 border-t-4 border-l-4', '-top-3 -right-3 border-t-4 border-r-4', '-bottom-3 -left-3 border-b-4 border-l-4', '-right-3 -bottom-3 border-r-4 border-b-4'].map((c) => <span key={c} aria-hidden className={`absolute h-9 w-9 border-coral-deep ${c}`} />)}
        <motion.div animate={{ rotate: stage === 0 ? -5 : 0 }} transition={{ type: 'spring', stiffness: 90, damping: 14 }} className={`relative overflow-hidden rounded-md p-5 shadow-lift sm:p-7 ${stage === 0 ? 'bg-[linear-gradient(105deg,#fffdf9_44%,#e9e0d3_50%,#fbf8f2_57%)]' : 'bg-card'}`}>
          <p className="text-[0.65rem] tracking-[0.18em] text-muted uppercase">Sample lab · 14 Nov</p>
          <p className="mt-1 font-serif text-3xl">Blood test</p>
          <table className="mt-3 w-full border-t-2 border-plum text-sm">
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.name} className={`border-b border-rule transition-colors duration-500 ${stage >= 2 && r.flag ? 'bg-blush font-bold' : ''}`}>
                  <th scope="row" className="py-2.5 pl-1.5 text-left font-[inherit]">{r.name}</th>
                  <td className="py-2.5 pr-1.5 text-right">
                    <span className={stage === 1 && r.name === 'Ferritin' ? 'rounded border-2 border-dashed border-emph px-1.5 py-0.5' : ''}>{r.value}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {stage === 1 && <span aria-hidden className="beam" />}
        </motion.div>
      </div>

      {stage === 0 && <span aria-hidden className="fade-in absolute top-6 right-[6%] grid h-16 w-16 place-items-center rounded-full bg-plum text-porcelain shadow-lift"><Camera size={26} /></span>}
      {stage === 2 && (
        <p className="fade-in absolute right-1 bottom-24 w-56 rounded-2xl rounded-tr-none bg-plum p-4 font-serif text-xl leading-snug text-porcelain shadow-lift">Below the range your lab printed: 30 to 100.</p>
      )}
      {stage === 3 && (
        <p className="fade-in absolute right-1 bottom-20 w-60 -rotate-3 bg-coral p-4 text-center font-serif text-2xl leading-snug shadow-lift">Should we check my vitamin D again?</p>
      )}

      {/* the guide, leaning in at the corner */}
      <div className="absolute bottom-4 left-3 flex items-end gap-2">
        <span className="block h-28 w-28 shrink-0 overflow-hidden rounded-full border-4 border-card bg-lavender shadow-lift">
          <Guide pose={s.pose} viewBox="102 34 180 180" overflow="hidden" className="h-full w-full" aria-hidden />
        </span>
        <p key={stage} className="fade-in mb-4 rounded-2xl rounded-bl-none bg-card px-4 py-2 text-sm font-semibold shadow-lift">{s.says}</p>
      </div>
    </div>
  )
}

function Step({ i, active, onSeen }: { i: number; active: boolean; onSeen: (i: number) => void }) {
  const ref = useRef<HTMLLIElement>(null)
  const seen = useInView(ref, { margin: '-48% 0px -48% 0px' })
  useEffect(() => {
    if (seen) onSeen(i)
  }, [seen, i, onSeen])
  return (
    <li ref={ref} className="lg:flex lg:min-h-[62vh] lg:flex-col lg:justify-center">
      <div className={`border-l-2 pl-6 transition-[border-color,opacity] duration-500 ${active ? 'border-coral-deep' : 'border-rule lg:opacity-45'}`}>
        <span className="font-serif text-2xl text-emph italic">{['First', 'Then', 'Next', 'Last'][i]}</span>
        <h3 className="mt-1 text-4xl leading-tight sm:text-5xl">{STEPS[i].title}</h3>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-soft">{STEPS[i].body}</p>
      </div>
      <div className="mt-8 mb-10 lg:hidden"><Sheet stage={i} /></div>
    </li>
  )
}

export function How() {
  const [stage, setStage] = useState(0)
  return (
    <section id="how" className="bg-porcelain py-16 lg:pt-24 lg:pb-8">
      <div className="wrap">
        <h2 className="max-w-3xl text-[clamp(2.8rem,6vw,5.2rem)] leading-[0.96] tracking-[-0.02em]">One page, from <em className="text-emph">photo to question.</em></h2>
        <div className="mt-10 lg:mt-0 lg:grid lg:grid-cols-2 lg:gap-16">
          <ol>{STEPS.map((s, i) => <Step key={s.title} i={i} active={stage === i} onSeen={setStage} />)}</ol>
          <div className="hidden lg:block">
            <div className="sticky top-0 flex h-screen items-center"><Sheet stage={stage} /></div>
          </div>
        </div>
      </div>
    </section>
  )
}
