import { Guide } from '../character/Guide'
import { HISTORY, RANGE, ROWS } from './sample'

const GETS = [['The trend', 'Four results in date order, not one in isolation.'], ['The source', 'Each value with the range that lab printed.'], ['The questions', 'What the patient wants to ask, chosen beforehand.']]

export function Doctors() {
  return (
    <section id="doctors" className="overflow-hidden bg-lavender pt-16 lg:pt-24">
      <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.35fr] lg:gap-6">
        <div className="pb-4 lg:pb-20">
          <p className="eyebrow !text-plum">For doctors</p>
          <h2 className="mt-4 text-[clamp(2.8rem,5.4vw,5rem)] leading-[0.96] tracking-[-0.02em]">A patient who arrives <em>with the page.</em></h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed">Your judgement stays where it is. MediQora does not diagnose or advise treatment.</p>
          <ul className="mt-8 max-w-md">
            {GETS.map(([k, v]) => (
              <li key={k} className="grid grid-cols-[9rem_1fr] gap-3 border-t border-plum/25 py-4">
                <span className="font-serif text-2xl">{k}</span>
                <span className="text-soft">{v}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-soft">There is no clinician account yet. The first version is for people reading their own reports.</p>
        </div>

        <div className="relative flex flex-col justify-end sm:flex-row sm:items-end sm:justify-start">
          <Guide pose="explain" overflow="hidden" viewBox="60 20 340 400" className="order-1 mx-auto block w-3/4 sm:order-2 sm:-ml-10 sm:w-[48%] sm:shrink-0" aria-hidden />
          <article className="relative z-10 order-2 mb-10 -rotate-1 bg-card p-6 shadow-lift sm:order-1 sm:w-[60%] sm:shrink-0 sm:p-8">
            <header className="flex items-baseline justify-between gap-3 border-b-2 border-plum pb-3">
              <h3 className="text-3xl">Visit summary</h3>
              <span className="text-xs text-muted">Sample · 17 Dec</span>
            </header>
            <p className="eyebrow mt-4">Vitamin D, {RANGE.unit}</p>
            <ol className="mt-2 flex h-28 items-end gap-3">
              {HISTORY.map((h, i) => (
                <li key={h.month} className="flex flex-1 flex-col items-center gap-1">
                  <span className="tnum text-sm font-semibold">{h.value}</span>
                  <span className={`w-full rounded-t ${i === 3 ? 'bg-coral-deep' : 'bg-plum'}`} style={{ height: `${h.value * 1.9}px` }} />
                  <span className="text-xs text-muted">{h.month}</span>
                </li>
              ))}
            </ol>
            <p className="eyebrow mt-5">14 November</p>
            <ul className="mt-1 text-sm">
              {ROWS.map((r) => (
                <li key={r.name} className={`grid grid-cols-[1fr_3rem_5.5rem] border-b border-rule px-1 py-1.5 ${r.flag ? 'bg-blush font-bold' : ''}`}>
                  <span>{r.name}</span><span className="tnum text-right">{r.value}</span><span className="text-right text-muted">{r.range}</span>
                </li>
              ))}
            </ul>
            <p className="eyebrow mt-5">The patient asks</p>
            <ul className="mt-2 space-y-1 font-serif text-xl leading-snug">
              <li>Should we check my vitamin D again, and when?</li>
              <li>Could anything in my routine explain the drop?</li>
            </ul>
          </article>
        </div>
      </div>
    </section>
  )
}
