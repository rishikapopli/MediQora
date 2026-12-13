import { AnimatePresence, motion } from 'framer-motion'
import { BookOpen, FileText, GitCompareArrows, Lock, MessagesSquare, Pill, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { PERSON } from '../../data/sample'
import { Compare } from '../product/Compare'
import { Findings } from '../product/Findings'
import { Library } from '../product/Library'
import { Medicine } from '../product/Medicine'
import { Prepare } from '../product/Prepare'
import { ReportView } from '../product/ReportView'
import { Research } from '../product/Research'
import { Sprig } from '../ui/Art'
import { Reveal } from '../ui/Reveal'

type View = 'report' | 'compare' | 'research' | 'questions' | 'library'
const VIEWS: { id: View; label: string; icon: LucideIcon }[] = [
  { id: 'report', label: 'Report', icon: FileText },
  { id: 'compare', label: 'Compare', icon: GitCompareArrows },
  { id: 'research', label: 'Research', icon: Pill },
  { id: 'questions', label: 'Questions', icon: MessagesSquare },
  { id: 'library', label: 'Library', icon: BookOpen },
]

export function Showcase() {
  const [view, setView] = useState<View>('report')
  return (
    <section id="product" className="relative overflow-hidden bg-lavender py-24 lg:py-32">
      <div aria-hidden className="paper absolute inset-0" />
      <Sprig className="absolute -top-4 right-[4%] hidden h-80 w-52 rotate-[18deg] text-plum md:block" leaf="var(--color-porcelain)" />
      <div className="wrap relative">
        <Reveal>
          <p className="eyebrow !text-plum">The MediQora experience</p>
          <h2 className="display mt-5">Complex reports.<br /><em>Simple insights.</em></h2>
          <p className="mt-6 max-w-lg text-lg text-soft">Explore the interface with a fictional record. Pick a result, switch language, compare two reports, build your questions.</p>
        </Reveal>

        <Reveal delay={0.1} className="mt-14">
          <div className="overflow-hidden rounded-2xl bg-card shadow-lift">
            <div className="flex items-center gap-3 border-b border-rule bg-oat px-4 py-3">
              <span aria-hidden className="flex gap-1.5">
                <i className="h-2.5 w-2.5 rounded-full bg-coral" /><i className="h-2.5 w-2.5 rounded-full bg-clay" /><i className="h-2.5 w-2.5 rounded-full bg-moss" />
              </span>
              <span className="mx-auto flex items-center gap-2 rounded-full bg-card px-4 py-1 text-xs text-muted"><Lock size={11} /> MediQora · product preview</span>
              <span className="hidden text-xs font-semibold sm:block">{PERSON.name}</span>
            </div>
            <div className="lg:grid lg:grid-cols-[13rem_1fr]">
              <div role="tablist" aria-label="Product areas" className="flex overflow-x-auto border-b border-rule bg-plum p-2 text-porcelain lg:flex-col lg:gap-1 lg:border-b-0 lg:p-4">
                {VIEWS.map(({ id, label, icon: Icon }) => (
                  <button key={id} type="button" role="tab" aria-selected={view === id} onClick={() => setView(id)} className={`flex min-h-11 flex-1 items-center justify-center gap-2.5 px-3 text-sm font-medium whitespace-nowrap transition-colors max-sm:flex-col max-sm:gap-1 max-sm:py-2 max-sm:text-[0.68rem] lg:flex-none lg:justify-start ${view === id ? 'bg-porcelain text-plum' : 'hover:bg-porcelain/10'}`}>
                    <Icon size={17} strokeWidth={1.5} /> {label}
                  </button>
                ))}
              </div>
              <div role="tabpanel" className="min-h-[38rem] min-w-0 p-4 sm:p-7">
                <AnimatePresence mode="wait">
                  <motion.div key={view} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                    {view === 'report' && <ReportView />}
                    {view === 'compare' && <><Compare /><Findings /></>}
                    {view === 'research' && <><Research /><Medicine /></>}
                    {view === 'questions' && <Prepare />}
                    {view === 'library' && <Library />}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
