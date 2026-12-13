import { ExternalLink, Search } from 'lucide-react'
import { useState } from 'react'

const M = 'https://medlineplus.gov/'
const LIBRARY = [
  { kind: 'Test', title: 'TSH test', summary: 'Measures thyroid stimulating hormone in the blood. It is used to check how the thyroid is working.', mine: 'In 4 of your reports', href: `${M}lab-tests/tsh-thyroid-stimulating-hormone-test/` },
  { kind: 'Test', title: 'HbA1c test', summary: 'Shows average blood glucose over about the past three months. It is used in looking for and following diabetes.', mine: 'In 4 of your reports', href: `${M}lab-tests/hemoglobin-a1c-hba1c-test/` },
  { kind: 'Medicine', title: 'Vitamin D', summary: 'A nutrient that helps the body absorb calcium. Ask your doctor or pharmacist before starting, stopping or changing a supplement.', mine: 'On your medicine list', href: `${M}vitamind.html` },
  { kind: 'Concept', title: 'Reference range', summary: 'The span of values a lab expects for most healthy people. A result outside it does not by itself mean something is wrong.', mine: 'Appears on every report', href: `${M}lab-tests/how-to-understand-your-lab-results/` },
  { kind: 'Concept', title: 'Cholesterol levels', summary: 'A lipid panel reports LDL, HDL, triglycerides and total cholesterol, which are read together.', mine: 'In 4 of your reports', href: `${M}lab-tests/cholesterol-levels/` },
]

export function Research() {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(LIBRARY[0].title)
  const hits = LIBRARY.filter((e) => `${e.title} ${e.kind} ${e.summary}`.toLowerCase().includes(query.trim().toLowerCase()))
  return (
    <div className="rounded-2xl border border-rule bg-sheet p-4 shadow-sheet sm:p-7">
      <label className="flex items-center gap-3 border-b-2 border-ink pb-3">
        <Search size={20} />
        <span className="sr-only">Search the sample library</span>
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Try “thyroid” or “medicine”" className="min-h-10 w-full min-w-0 bg-transparent font-serif text-2xl outline-none placeholder:text-moss/70 focus-visible:outline-none" />
      </label>
      <ul className="mt-2">
        {hits.map((e) => {
          const expanded = open === e.title
          return (
            <li key={e.title} className="border-b border-rule">
              <button type="button" aria-expanded={expanded} onClick={() => setOpen(expanded ? '' : e.title)} className="flex w-full items-baseline gap-4 py-4 text-left">
                <span className="eyebrow w-20 shrink-0">{e.kind}</span>
                <span className="flex-1 font-serif text-xl">{e.title}</span>
                <span className="hidden text-xs text-teal sm:block">{e.mine}</span>
              </button>
              {expanded && (
                <div className="pb-5 sm:pl-24">
                  <p className="text-ink-soft">{e.summary}</p>
                  <a href={e.href} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-10 items-center gap-2 text-sm font-medium underline underline-offset-4">
                    Read at MedlinePlus <ExternalLink size={14} />
                  </a>
                </div>
              )}
            </li>
          )
        })}
      </ul>
      {!hits.length && <p className="py-8 text-center text-moss">Nothing in this sample library matches. MediQora says so rather than guessing.</p>}
    </div>
  )
}
