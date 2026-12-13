import { Guide } from '../character/Guide'
import { HISTORY, RANGE } from './sample'

export function Doctors() {
  return (
    <section id="doctors" className="overflow-hidden bg-lavender pt-24 lg:pt-32">
      <div className="wrap grid items-end gap-10 lg:grid-cols-[1fr_1.1fr]">
        <div className="pb-4 lg:pb-32">
          <p className="eyebrow !text-plum">For doctors</p>
          <h2 className="mt-4 text-[clamp(2.8rem,5.4vw,4.8rem)] leading-[0.96] tracking-[-0.02em]">A patient who arrives <em>with the page.</em></h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed">Past results in date order, and the questions already chosen. Your judgement stays where it is: MediQora does not diagnose or advise treatment.</p>
          <p className="mt-4 max-w-md text-sm text-soft">There is no clinician account yet. The first version is for people reading their own reports.</p>
        </div>
        <div className="relative mx-auto w-full max-w-lg">
          <Guide pose="explain" overflow="hidden" viewBox="20 20 380 400" className="ml-auto block w-[78%]" aria-hidden />
          <div className="relative -mt-16 -rotate-2 bg-card p-6 shadow-lift sm:absolute sm:bottom-10 sm:left-0 sm:mt-0 sm:w-64">
            <p className="font-serif text-2xl">Since March</p>
            <ul className="mt-3 text-sm">
              {HISTORY.map((h) => (
                <li key={h.month} className="flex justify-between border-t border-rule py-2">
                  <span>{h.date}</span>
                  <span className="tnum font-semibold">{h.value} {RANGE.unit}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-muted">Vitamin D · sample data</p>
          </div>
        </div>
      </div>
    </section>
  )
}
