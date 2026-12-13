import { useState } from 'react'
import { RoomHead } from './RoomHead'

const DETAILS = [['Name', 'Asha Verma'], ['Phone', '98XXX XX210'], ['Address', '14, Sample Nagar']]

export function Cloakroom() {
  const [hidden, setHidden] = useState(false)
  return (
    <section id="private" className="on-dark bg-plum py-24 text-porcelain lg:py-32 [&_header_p:last-child]:text-lavender">
      <div className="wrap">
        <RoomHead no="5" title={<>Your name <em className="text-coral">stays with you.</em></>}>
          Explaining a page does not require knowing whose it is. We are designing MediQora to set your details aside first.
        </RoomHead>
        <div className="mx-auto mt-14 max-w-md rounded-3xl bg-card p-8 text-plum shadow-lift">
          <dl>
            {DETAILS.map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-4 border-b border-rule py-4">
                <dt className="text-muted">{k}</dt>
                <dd className={`rounded-full px-3 font-semibold ${hidden ? 'bg-plum text-plum select-none' : ''}`}>{hidden ? <><span aria-hidden>●●●●●●●</span><span className="sr-only">hidden</span></> : v}</dd>
              </div>
            ))}
          </dl>
          <button type="button" aria-pressed={hidden} onClick={() => setHidden(!hidden)} className="mt-6 min-h-12 w-full rounded-full bg-plum text-sm font-semibold text-porcelain hover:bg-plum-soft">{hidden ? 'Bring my details back' : 'Set my details aside'}</button>
        </div>
        <p className="mx-auto mt-6 max-w-md text-center text-sm text-lavender">This shows the idea. It is still being tested and is not live. This page collects nothing.</p>
      </div>
    </section>
  )
}
