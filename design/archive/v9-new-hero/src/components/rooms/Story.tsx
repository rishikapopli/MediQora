import { useState } from 'react'
import { RoomHead } from './RoomHead'

const VISITS = [
  { when: 'Last winter', title: 'A routine visit', notes: [['First time', 'Sleep has been patchy.'], ['First time', 'They suggested more time outdoors.']] },
  { when: 'Spring', title: 'A check-back', notes: [['Changed', 'Sleep is a little better.'], ['Same as before', 'More time outdoors, please.']] },
  { when: 'Summer', title: 'A new concern', notes: [['New', 'Headaches in the afternoon.'], ['Not mentioned this time', 'Sleep. That does not mean it is solved.']] },
  { when: 'Autumn', title: 'Looking again', notes: [['Same as before', 'Headaches, now and then.'], ['Worth finding', 'This mentions an earlier visit you have not added.']] },
]

export function Story() {
  const [on, setOn] = useState(2)
  const v = VISITS[on]
  return (
    <section id="story" className="bg-oat py-24 lg:py-32">
      <div className="wrap">
        <RoomHead no="3" title={<>Then <em className="text-emph">and now.</em></>}>
          Every paper keeps its place in time. Open a visit to see what was new and what changed since the one before.
        </RoomHead>
        <ol className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-4">
          {VISITS.map((x, i) => (
            <li key={x.when}>
              <button type="button" aria-pressed={on === i} onClick={() => setOn(i)} className={`w-full rounded-t-full px-4 pt-14 pb-6 text-center transition-[background-color,translate] duration-300 ${on === i ? '-translate-y-2 bg-plum text-porcelain' : 'bg-card hover:bg-blush'}`}>
                <span className="block font-serif text-3xl">{x.when}</span>
                <span className="block text-sm opacity-70">{x.title}</span>
              </button>
            </li>
          ))}
        </ol>
        <ul aria-live="polite" className="mt-8 grid min-h-44 gap-4 md:grid-cols-2">
          {v.notes.map(([tag, line]) => (
            <li key={line} className="fade-in rounded-3xl bg-card p-7">
              <p className="eyebrow !text-accent">{tag}</p>
              <p className="mt-3 font-serif text-3xl leading-snug">{line}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
