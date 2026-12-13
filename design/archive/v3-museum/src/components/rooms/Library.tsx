import { useState } from 'react'
import { RoomHead } from './RoomHead'

const BOOKS = [
  { title: 'Notes from your lab', colour: 'bg-coral text-plum-deep', h: 'h-64', can: 'The method used and the range this particular lab compares you against.', cannot: 'Why your number is what it is.' },
  { title: 'Medical reference books', colour: 'bg-lavender text-plum-deep', h: 'h-72', can: 'What a test measures and the common reasons it moves.', cannot: 'Which of those reasons, if any, applies to you.' },
  { title: 'Patient leaflets', colour: 'bg-porcelain text-plum-deep', h: 'h-56', can: 'A short, readable account of a condition or a medicine.', cannot: 'Whether you have the condition, or should take the medicine.' },
  { title: 'Research papers', colour: 'bg-moss text-plum-deep', h: 'h-68', can: 'What was studied, in whom, and what the authors found.', cannot: 'A promise that the finding holds for someone unlike the people studied.' },
]

export function Library() {
  const [on, setOn] = useState(1)
  const b = BOOKS[on]
  return (
    <section id="library" className="on-dark bg-espresso py-24 text-porcelain lg:py-32">
      <div className="wrap">
        <RoomHead dark no="Room 3" room="The library" title={<>Read further. <em className="text-coral">Know the source.</em></>}>
          Research sits on its own shelf, apart from your results. Every summary says where it came from and how far it can be trusted to speak about you.
        </RoomHead>

        <div className="mt-16 grid items-end gap-12 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <div className="flex h-80 items-end justify-center gap-2 px-4 sm:gap-3">
              {BOOKS.map((x, i) => (
                <button key={x.title} type="button" aria-pressed={on === i} onClick={() => setOn(i)} className={`${x.colour} ${x.h} relative w-16 rounded-t-md border-y-8 border-double border-plum/40 transition-[translate] duration-500 sm:w-20 ${on === i ? '-translate-y-6' : 'hover:-translate-y-2'}`}>
                  <span className="spine font-serif text-lg sm:text-xl">{x.title}</span>
                </button>
              ))}
            </div>
            <div aria-hidden className="h-4 bg-clay shadow-lift" />
          </div>

          <div aria-live="polite" className="grid rounded-md bg-card text-plum shadow-lift sm:grid-cols-2">
            <div className="border-b border-rule p-7 sm:border-r sm:border-b-0">
              <p className="eyebrow">{b.title}</p>
              <p className="mt-4 font-serif text-2xl italic">What it can tell you</p>
              <p className="mt-2 leading-relaxed text-soft">{b.can}</p>
            </div>
            <div className="p-7">
              <p className="eyebrow" aria-hidden>&nbsp;</p>
              <p className="mt-4 font-serif text-2xl italic">What it cannot</p>
              <p className="mt-2 leading-relaxed text-soft">{b.cannot}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
