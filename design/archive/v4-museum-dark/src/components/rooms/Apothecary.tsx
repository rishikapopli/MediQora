import { useState } from 'react'
import { RoomHead } from './RoomHead'

const MEDS = [
  { name: 'Metformin', colour: '#a9622f', kind: 'Biguanide', use: 'Used for type 2 diabetes, to lower blood sugar.', side: 'Nausea, loose stools, stomach upset.', care: 'Doctors usually check kidney function for people taking it.' },
  { name: 'Atorvastatin', colour: '#6d4a8c', kind: 'Statin', use: 'Used to lower cholesterol.', side: 'Muscle aches, headache, digestive upset.', care: 'Tell a doctor about unexplained muscle pain or any liver disease.' },
  { name: 'Pantoprazole', colour: '#5d6b4a', kind: 'Proton pump inhibitor', use: 'Used to reduce stomach acid.', side: 'Headache, diarrhoea.', care: 'Long-term use is worth reviewing with a doctor.' },
]

export function Apothecary() {
  const [on, setOn] = useState(0)
  const m = MEDS[on]
  return (
    <section id="medicines" className="on-dark bg-espresso py-24 text-porcelain lg:py-32">
      <div className="wrap">
        <RoomHead dark no="Room 4" room="The apothecary" title={<>Know what’s <em className="text-coral">in the strip.</em></>}>
          Look up a medicine from your prescription: what it is for, common side effects, precautions and where that information comes from.
        </RoomHead>
        <div className="mt-16 grid items-end gap-12 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <div className="flex items-end justify-center gap-4 sm:gap-8">
              {MEDS.map((x, i) => (
                <button key={x.name} type="button" aria-pressed={on === i} onClick={() => setOn(i)} className={`flex w-24 flex-col items-center transition-[translate] duration-500 sm:w-32 ${on === i ? '-translate-y-5' : 'hover:-translate-y-2'}`}>
                  <span className="h-6 w-2/3 rounded-t-md bg-porcelain" />
                  <span className="grid h-44 w-full place-items-center rounded-xl sm:h-52" style={{ background: x.colour }}>
                    <span className="w-full bg-card px-1 py-4 text-plum">
                      <span className="block font-serif text-2xl">℞</span>
                      <span className="block font-serif text-base leading-tight sm:text-xl">{x.name}</span>
                    </span>
                  </span>
                </button>
              ))}
            </div>
            <div aria-hidden className="h-4 bg-clay shadow-lift" />
          </div>
          <div aria-live="polite" className="bg-card p-7 text-plum shadow-lift sm:p-9">
            <p className="eyebrow">{m.kind}</p>
            <p className="mt-2 font-serif text-5xl">{m.name}</p>
            <dl className="mt-6">
              {[['What it is for', m.use], ['Common side effects', m.side], ['Precautions', m.care], ['Read more in', 'The package leaflet and a standard medicine reference. MediQora will link each source.']].map(([k, v]) => (
                <div key={k} className="grid gap-1 border-t border-rule py-3 sm:grid-cols-[10rem_1fr]"><dt className="text-sm font-semibold">{k}</dt><dd className="text-soft">{v}</dd></div>
              ))}
            </dl>
            <p className="mt-4 bg-blush p-3 text-sm font-semibold">Information only. Do not start, stop or change a medicine without your doctor.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
