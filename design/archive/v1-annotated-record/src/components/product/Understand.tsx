import { AnimatePresence, motion } from 'framer-motion'
import { Check, Plus } from 'lucide-react'
import { useState } from 'react'
import { Tabs } from '../ui/Tabs'

const LINES = [
  {
    id: 'tsh', original: 'S.TSH (CLIA)   6.80 µIU/mL\n[0.40-4.50]  H',
    title: 'Thyroid stimulating hormone is above the range',
    plain: 'TSH is the pituitary gland’s signal to the thyroid. This lab prints 0.40 to 4.50, and yours is 6.80. “H” is the lab’s mark for high.',
    terms: [['CLIA', 'Chemiluminescence immunoassay, the method the lab used.'], ['H', 'Flagged high against this lab’s own range.']],
  },
  {
    id: 'hba1c', original: 'HbA1c (HPLC)   5.6 %\n[4.0-5.6]',
    title: 'HbA1c is at the top of the range',
    plain: 'This reflects average blood sugar over roughly two to three months. 5.6% is the upper limit this lab prints.',
    terms: [['HPLC', 'High performance liquid chromatography, a measurement method.'], ['HbA1c', 'Haemoglobin with glucose attached to it.']],
  },
  {
    id: 'ldl', original: 'LDL-C (Direct)   104 mg/dL\n[<100]  H',
    title: 'LDL cholesterol is slightly above the range',
    plain: 'LDL is cholesterol carried in particles that can build up in artery walls. The lab prints “under 100”. Yours is 104.',
    terms: [['LDL-C', 'Low-density lipoprotein cholesterol.'], ['Direct', 'Measured directly, not calculated from other values.']],
  },
]

export function Understand() {
  const [active, setActive] = useState(LINES[0].id)
  const [view, setView] = useState<'both' | 'original' | 'plain'>('both')
  const [glossary, setGlossary] = useState<[string, string][]>([])
  const saved = (t: string) => glossary.some(([x]) => x === t)
  const line = LINES.find((l) => l.id === active)!
  return (
    <div>
      <Tabs label="View" value={view} onChange={setView} options={[{ id: 'both', label: 'Side by side' }, { id: 'original', label: 'Original' }, { id: 'plain', label: 'Explained' }]} />
      <div className={`mt-4 grid overflow-hidden rounded-2xl border border-rule bg-sheet shadow-sheet ${view === 'both' ? 'md:grid-cols-2' : ''}`}>
        {view !== 'plain' && (
          <div className="min-w-0 border-rule bg-bone/40 p-5 sm:p-7 md:border-r">
            <p className="eyebrow mb-4">As printed · page 2</p>
            <ul className="space-y-1">
              {LINES.map((l) => (
                <li key={l.id}>
                  <button type="button" aria-pressed={l.id === active} onClick={() => setActive(l.id)} className={`block w-full rounded-md px-2 py-3 text-left font-mono text-xs leading-6 whitespace-pre-wrap ${l.id === active ? 'bg-mark' : 'hover:bg-sheet'}`}>
                    {l.original}
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm text-moss">Choose a line to see what it says.</p>
          </div>
        )}
        {view !== 'original' && (
          <div className="min-h-80 min-w-0 p-5 sm:p-7">
            <p className="eyebrow mb-4">In plain language</p>
            {view === 'plain' && (
              <div className="mb-5">
                <Tabs label="Finding" value={active} onChange={setActive} options={LINES.map((l) => ({ id: l.id, label: l.id === 'hba1c' ? 'HbA1c' : l.id.toUpperCase() }))} />
              </div>
            )}
            <AnimatePresence mode="wait">
              <motion.div key={line.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                <h4 className="font-serif text-2xl leading-snug">{line.title}</h4>
                <p className="mt-3 leading-relaxed text-ink-soft">{line.plain}</p>
                <dl className="mt-5 space-y-2 border-t border-rule pt-4 text-sm">
                  {line.terms.map(([t, d]) => (
                    <div key={t} className="grid grid-cols-[4.5rem_1fr_auto] items-start gap-3">
                      <dt className="font-mono text-teal">{t}</dt>
                      <dd>{d}</dd>
                      <dd>
                        <button type="button" disabled={saved(t)} onClick={() => setGlossary([...glossary, [t, d]])} aria-label={saved(t) ? `${t} is in your glossary` : `Save ${t} to your glossary`} className="-mt-1.5 grid h-8 w-8 place-items-center rounded-full border border-rule hover:border-ink disabled:cursor-default disabled:bg-mark">
                          {saved(t) ? <Check size={14} /> : <Plus size={14} />}
                        </button>
                      </dd>
                    </div>
                  ))}
                </dl>
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <figure className="rounded-2xl border border-rule bg-sheet p-5">
          <p className="eyebrow">When a report is unsure</p>
          <blockquote className="mt-3 font-mono text-sm">“Features <span className="bg-mark">may represent</span> early thyroiditis. Clinical correlation suggested.”</blockquote>
          <figcaption className="mt-3 text-ink-soft">The report raises a <strong className="font-semibold">possibility</strong>, not a finding of thyroiditis, and asks a doctor to weigh it with your symptoms.</figcaption>
        </figure>
        <div className="rounded-2xl border border-rule bg-sheet p-5" aria-live="polite">
          <p className="eyebrow">Your glossary · {glossary.length} saved</p>
          {glossary.length === 0 && <p className="mt-3 text-sm text-moss">Press + beside a term to keep its meaning here.</p>}
          <dl className="mt-3 space-y-2 text-sm">
            {glossary.map(([t, d]) => (
              <div key={t}><dt className="inline font-mono text-teal">{t} </dt><dd className="inline">{d}</dd></div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  )
}
