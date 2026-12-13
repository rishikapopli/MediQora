import { FileQuestion } from 'lucide-react'
import { useState } from 'react'
import { Tabs } from '../ui/Tabs'

type Status = 'changed' | 'stable' | 'new' | 'unmentioned'

/** Written findings (not numbers) from two fictional abdominal ultrasound reports. */
const FINDINGS: { name: string; status: Status; before: string | null; after: string | null; life: string }[] = [
  { name: 'Liver', status: 'changed', before: '“Grade I fatty changes.”', after: '“Grade I–II fatty changes.”', life: 'First recorded Jun 2025 · worded differently Nov 2026' },
  { name: 'Gallbladder', status: 'stable', before: '“Normal in size and wall thickness.”', after: '“Normal in size and wall thickness.”', life: 'Recorded in both reports' },
  { name: 'Right kidney', status: 'new', before: null, after: '“6 mm cortical cyst, likely benign.”', life: 'First recorded Nov 2026' },
  { name: 'Spleen', status: 'unmentioned', before: '“Borderline enlarged.”', after: null, life: 'Not mentioned in Nov 2026. That does not mean it resolved.' },
]
const LABEL: Record<Status, string> = { changed: 'Changed', stable: 'Stable', new: 'New', unmentioned: 'Not mentioned' }
type Filter = Status | 'all'
const OPTIONS: { id: Filter; label: string }[] = [{ id: 'all', label: 'All' }, ...(Object.keys(LABEL) as Status[]).map((id) => ({ id, label: LABEL[id] }))]

export function Findings() {
  const [filter, setFilter] = useState<Filter>('all')
  const shown = FINDINGS.filter((f) => filter === 'all' || f.status === filter)
  return (
    <div className="mt-5 rounded-2xl border border-rule bg-sheet p-4 shadow-sheet sm:p-7">
      <h4 className="font-serif text-2xl">Written findings, too</h4>
      <p className="mt-1 text-sm text-moss">Ultrasound, June 2025 against November 2026 · sample</p>
      <Tabs className="mt-4" label="Filter findings" value={filter} onChange={setFilter} options={OPTIONS} />
      <ul className="mt-3 divide-y divide-rule">
        {shown.map((f) => (
          <li key={f.name} className="py-4">
            <div className="flex items-center justify-between gap-3">
              <span className="font-medium">{f.name}</span>
              <span className={`rounded-full px-2.5 py-1 text-xs ${f.status === 'stable' ? 'bg-mist' : f.status === 'unmentioned' ? 'border border-rule' : 'bg-ochre-wash text-ochre'}`}>{LABEL[f.status]}</span>
            </div>
            <dl className="mt-2 grid gap-2 text-sm sm:grid-cols-2">
              {([['Jun 2025', f.before], ['Nov 2026', f.after]] as const).map(([when, words]) => (
                <div key={when}>
                  <dt className="eyebrow">{when}</dt>
                  <dd className={words ? 'font-serif text-lg leading-snug' : 'text-moss'}>{words ?? 'Nothing written'}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-xs text-teal">{f.life}</p>
          </li>
        ))}
      </ul>
      <p className="mt-2 flex gap-3 rounded-lg bg-ochre-wash px-4 py-3 text-sm text-ochre">
        <FileQuestion size={18} className="mt-0.5 shrink-0" />
        <span><strong className="font-semibold">Missing context:</strong> the November report says “compared with the study of 14 January 2025”. That study is not in your vault.</span>
      </p>
    </div>
  )
}
