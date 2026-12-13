import { useState } from 'react'
import { RoomHead } from './RoomHead'

const DETAILS = [['Name', 'Asha Verma'], ['Phone', '98XXX XX210'], ['Patient ID', 'SPL-004821'], ['Address', '14, Sample Nagar']]

export function Cloakroom() {
  const [masked, setMasked] = useState(false)
  return (
    <section id="cloakroom" className="on-dark bg-plum-deep py-24 text-porcelain lg:py-32">
      <div className="wrap">
        <RoomHead dark no="Room 5" room="The cloakroom" title={<>Check your name <em className="text-coral">at the door.</em></>}>
          An AI model does not need to know who you are to explain a ferritin result. We are designing MediQora to take names, numbers and IDs off before anything goes to one.
        </RoomHead>

        <div className="mt-16 grid items-start gap-12 lg:grid-cols-2">
          <div className="rounded-md bg-card p-7 text-plum shadow-lift">
            <p className="eyebrow">Sample report header</p>
            <dl className="mt-4">
              {DETAILS.map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-4 border-b border-rule py-3 font-mono text-sm">
                  <dt className="text-muted">{k}</dt>
                  <dd className={`rounded-sm px-1 transition-colors duration-500 ${masked ? 'bg-plum text-plum select-none' : ''}`}>{masked ? <><span aria-hidden>██████████</span><span className="sr-only">hidden</span></> : v}</dd>
                </div>
              ))}
              <div className="flex justify-between py-3 font-mono text-sm font-bold"><dt>S. FERRITIN</dt><dd>18 ng/mL</dd></div>
            </dl>
            <button type="button" aria-pressed={masked} onClick={() => setMasked(!masked)} className="mt-4 min-h-12 rounded-full bg-plum px-6 text-sm font-semibold text-porcelain hover:bg-plum-soft">{masked ? 'Collect my details' : 'Hand in my details'}</button>
          </div>

          <div>
            <div aria-hidden className="border-t-8 border-clay">
              <div className="grid grid-cols-4 gap-2 px-2">
                {DETAILS.map(([k], i) => (
                  <div key={k} className="flex flex-col items-center">
                    <span className="h-8 w-1 bg-clay" />
                    <span className={`grid w-full max-w-24 place-items-center rounded-t-full rounded-b-lg pt-5 pb-4 text-center text-plum-deep transition-[background-color,translate] duration-700 ${masked ? 'bg-coral' : 'translate-y-0 border border-dashed border-porcelain/30 text-porcelain/50'}`}>
                      <span className="font-serif text-3xl">{masked ? i + 1 : '·'}</span>
                      <span className="text-[0.65rem] font-semibold uppercase">{k}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <p className="mt-10 font-serif text-3xl leading-snug">The result goes through. You stay here.</p>
            <p className="mt-4 max-w-md text-lavender">This shows the intended behaviour. Masking is still being tested and no live service exists yet. This page has no upload, accounts or analytics.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
