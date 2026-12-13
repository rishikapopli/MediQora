import { ExternalLink } from 'lucide-react'
import { useState } from 'react'
import { Tabs } from '../ui/Tabs'

const MEDICINES = [
  {
    id: 'd3', label: 'Vitamin D3', name: 'Cholecalciferol (vitamin D3)', source: 'a620058',
    facts: [
      ['Class', 'Vitamin D analogue'],
      ['Used for', 'Dietary supplement when vitamin D from food and sunlight is not enough.'],
      ['Side effects', 'Too much can raise calcium: nausea, constipation, weakness, unusual thirst.'],
      ['Precautions', 'Tell your doctor about kidney disease and every other medicine you take.'],
    ],
  },
  {
    id: 'pcm', label: 'Paracetamol', name: 'Paracetamol (acetaminophen)', source: 'a681004',
    facts: [
      ['Class', 'Analgesic and antipyretic (pain and fever)'],
      ['Used for', 'Mild to moderate pain, and lowering fever.'],
      ['Side effects', 'Rash, hives, itching or swelling need medical attention.'],
      ['Precautions', 'Too much can seriously damage the liver. Many combination products also contain it.'],
    ],
  },
]

export function Medicine() {
  const [id, setId] = useState('d3')
  const m = MEDICINES.find((x) => x.id === id)!
  return (
    <div className="mt-5 rounded-2xl border border-rule bg-sheet p-4 shadow-sheet sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h4 className="font-serif text-2xl">Medicine research</h4>
        <Tabs label="Medicine" value={id} onChange={setId} options={MEDICINES.map((x) => ({ id: x.id, label: x.label }))} />
      </div>
      <p className="mt-4 font-serif text-xl italic">{m.name}</p>
      <dl className="mt-2 divide-y divide-rule border-y border-rule">
        {m.facts.map(([k, v]) => (
          <div key={k} className="grid gap-1 py-3 text-sm sm:grid-cols-[8rem_1fr]">
            <dt className="eyebrow">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <a href={`https://medlineplus.gov/druginfo/meds/${m.source}.html`} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-medium underline underline-offset-4">
        Source: MedlinePlus drug information <ExternalLink size={14} />
      </a>
      <p className="text-sm text-moss">General information only. MediQora never tells you to start, stop or change a medicine.</p>
    </div>
  )
}
