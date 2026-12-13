import { useState } from 'react'
import { RoomHead } from './RoomHead'

const LINES = [
  { code: 'S. FERRITIN', value: '18', unit: 'ng/mL', range: '13 – 150', name: 'Ferritin', what: 'A protein that stores iron. It gives an idea of how much iron your body has in reserve.', here: 'Your report shows 18, inside the lab’s range of 13 to 150, toward the lower end.' },
  { code: 'TSH', value: '2.10', unit: 'µIU/mL', range: '0.40 – 4.50', name: 'TSH', what: 'A signal from the pituitary gland that tells the thyroid how hard to work.', here: 'Your report shows 2.10, inside the lab’s range of 0.40 to 4.50.' },
  { code: '25-OH VIT D', value: '24', unit: 'ng/mL', range: '30 – 100', name: 'Vitamin D', what: 'A vitamin your body uses to absorb calcium, made mostly from sunlight.', here: 'Your report shows 24, below the lab’s range of 30 to 100. Ask your doctor what that means for you.' },
  { code: 'HBA1C', value: '5.4', unit: '%', range: '4.0 – 5.6', name: 'HbA1c', what: 'A measure of average blood sugar over roughly the past three months.', here: 'Your report shows 5.4, inside the lab’s range of 4.0 to 5.6.' },
]

export function ReadingRoom() {
  const [on, setOn] = useState(0)
  const line = LINES[on]
  return (
    <section id="reading" className="paper bg-porcelain py-24 lg:py-32">
      <div className="wrap">
        <RoomHead no="Room 1" room="The reading room" title={<>We read the <em className="text-emph">small print.</em></>}>
          Add a report or a photo of one. MediQora picks out each line so you can ask what it means, and keeps the original beside the explanation.
        </RoomHead>

        <div className="mt-16 grid items-start gap-12 lg:grid-cols-[1.4fr_1fr]">
          <figure>
            <div className="border-[10px] border-clay bg-card p-4 shadow-lift sm:border-[16px] sm:p-9">
              <p className="font-mono text-xs tracking-wider text-muted">SAMPLE PATHOLOGY LAB · BIOCHEMISTRY · 14 NOV 2026</p>
              <div className="mt-5 grid grid-cols-[2rem_1.5fr_1fr] gap-x-2 border-b-2 border-plum pb-2 font-mono text-[0.68rem] font-bold sm:grid-cols-[2.5rem_1.6fr_1fr_1fr]">
                <span /><span>TEST</span><span>RESULT</span><span className="hidden sm:block">REF. RANGE</span>
              </div>
              {LINES.map((l, i) => (
                <button key={l.code} type="button" aria-pressed={on === i} onClick={() => setOn(i)} className={`grid w-full grid-cols-[2rem_1.5fr_1fr] items-center gap-x-2 border-b border-dashed border-rule py-4 text-left font-mono text-xs sm:grid-cols-[2.5rem_1.6fr_1fr_1fr] sm:text-sm ${on === i ? 'bg-blush' : 'hover:bg-oat'}`}>
                  <span className={`ml-1 grid h-6 w-6 place-items-center rounded-full font-sans text-xs font-bold ${on === i ? 'bg-plum text-porcelain' : 'border border-plum'}`}>{i + 1}</span>
                  <span>{l.code}</span><span>{l.value} <span className="text-muted">{l.unit}</span></span><span className="hidden text-muted sm:block">{l.range}</span>
                </button>
              ))}
              <p className="mt-5 font-mono text-xs text-muted">Kindly correlate clinically.</p>
            </div>
            <figcaption className="mt-3 text-sm text-muted">Sample report. Press a line, or a number on the pocket guide.</figcaption>
          </figure>

          {/* A museum's handheld guide */}
          <div className="on-dark mx-auto w-full max-w-sm rounded-[2.5rem] bg-plum p-5 text-porcelain shadow-lift lg:sticky lg:top-24">
            <p className="eyebrow mb-3 text-center !text-lavender">Pocket guide</p>
            <div aria-live="polite" className="min-h-72 rounded-2xl bg-lilac p-6 text-plum">
              <p className="font-serif text-4xl">{line.name}</p>
              <p className="mt-3 text-sm leading-relaxed">{line.what}</p>
              <p className="mt-4 border-t border-plum/20 pt-4 text-sm leading-relaxed font-semibold">{line.here}</p>
              <p className="mt-4 text-xs text-accent">Source: line {on + 1} of your report</p>
            </div>
            <div className="mt-5 grid grid-cols-4 gap-3 px-2 pb-2">
              {LINES.map((l, i) => (
                <button key={l.code} type="button" aria-label={`Guide stop ${i + 1}, ${l.name}`} aria-pressed={on === i} onClick={() => setOn(i)} className={`aspect-square rounded-full font-serif text-2xl ${on === i ? 'bg-coral text-plum-deep' : 'bg-plum-soft hover:bg-accent'}`}>{i + 1}</button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
