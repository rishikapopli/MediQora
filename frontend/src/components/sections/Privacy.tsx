import { useState } from 'react'
import { ROWS } from './sample'

const DETAILS = [['Name', 'Asha Verma'], ['Phone', '98XXX XX210'], ['Address', '14, Sample Nagar']]

export function Privacy() {
  const [hidden, setHidden] = useState(false)
  return (
    <section id="private" className="on-dark bg-plum py-16 text-porcelain lg:py-24">
      <div className="wrap grid items-center gap-12 lg:grid-cols-2">
        <div>
          <h2 className="text-[clamp(2.8rem,6vw,5.2rem)] leading-[0.96] tracking-[-0.02em]">Your name <em className="text-coral">is not the point.</em></h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-lavender">Explaining a page does not need to know whose it is. MediQora sets your details aside before asking the AI.</p>
          <p className="mt-4 max-w-md text-sm text-lavender">The sample shows the idea. Removing details can miss something, so check the preview before translating. This page collects nothing.</p>
        </div>
        <div className="mx-auto w-full max-w-md rounded-md bg-card p-7 text-plum shadow-lift sm:p-9">
          <p className="text-[0.65rem] tracking-[0.18em] text-muted uppercase">Top of a sample report</p>
          <dl className="mt-3">
            {DETAILS.map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-4 border-b border-rule py-4">
                <dt className="text-muted">{k}</dt>
                <dd className={`rounded-sm px-2 font-semibold transition-colors duration-300 ${hidden ? 'bg-plum text-porcelain' : ''}`}>{hidden ? 'set aside' : v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-[0.65rem] tracking-[0.18em] text-muted uppercase">What is needed to explain it</p>
          <ul className="mt-1 text-sm">
            {ROWS.map((r) => <li key={r.name} className="flex justify-between border-b border-rule py-1.5"><span>{r.name}</span><span className="tnum"><strong>{r.value}</strong> <span className="text-muted">({r.range})</span></span></li>)}
          </ul>
          <button type="button" aria-pressed={hidden} onClick={() => setHidden(!hidden)} className="mt-6 min-h-12 w-full rounded-full bg-plum text-sm font-semibold text-porcelain hover:bg-plum-soft">{hidden ? 'Bring the details back' : 'Set the details aside'}</button>
        </div>
      </div>
    </section>
  )
}
