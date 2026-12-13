import { useState } from 'react'
import { RoomHead } from './RoomHead'

const READ = [
  ['Liver', 'Grade I fatty changes in liver.', ''],
  ['Kidneys', 'A small calculus in the right kidney cannot be excluded.', ''],
  ['Spleen', 'Normal in size.', ''],
  ['Date', '14 Nov 2026', 'Please check: the 4 was creased'],
]

export function Intake() {
  const [read, setRead] = useState(false)
  return (
    <section id="intake" className="paper bg-oat py-24 lg:py-32">
      <div className="wrap">
        <RoomHead no="Room 1" room="Intake" title={<>Bring it in, <em className="text-emph">creases and all.</em></>}>
          PDFs, scanned pages and phone photos are all welcome. MediQora reads the text, shows you what it found and asks about anything it is unsure of.
        </RoomHead>
        <div className="mt-16 grid items-center gap-12 lg:grid-cols-2">
          <figure>
            <div className="relative mx-auto max-w-md -rotate-2 overflow-hidden bg-[linear-gradient(105deg,#fdfbf7_46%,#e4dcd0_50%,#fbf8f2_54%)] p-8 shadow-lift">
              <p className="font-mono text-xs text-muted">SAMPLE IMAGING CENTRE · 1■ NOV 2026</p>
              <p className="mt-4 font-serif text-2xl">USG whole abdomen</p>
              <div className="mt-4 space-y-3 font-mono text-sm leading-relaxed">
                <p>LIVER: Grade I fatty changes in liver.</p>
                <p>KIDNEYS: A small calculus in the right kidney cannot be excluded.</p>
                <p>SPLEEN: Normal in size.</p>
              </div>
              {read && <span aria-hidden className="beam" />}
            </div>
            <figcaption className="mt-5 text-center text-sm text-muted">A sample photo of a printed report.</figcaption>
          </figure>
          <div>
            <button type="button" onClick={() => setRead(!read)} className="min-h-12 rounded-full bg-plum px-7 text-sm font-semibold text-porcelain hover:bg-plum-soft">{read ? 'Start again' : 'Read this report'}</button>
            <div aria-live="polite" className="mt-6 min-h-80">
              {read ? (
                <dl className="bg-card shadow-lift">
                  {READ.map(([k, v, flag], i) => (
                    <div key={k} className="fade-in grid gap-1 border-b border-rule p-4 sm:grid-cols-[7rem_1fr]" style={{ animationDelay: `${0.3 + i * 0.25}s` }}>
                      <dt className="eyebrow">{k}</dt>
                      <dd>{v}{flag && <span className="mt-2 block w-fit bg-blush px-2 py-1 text-xs font-semibold">{flag}</span>}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="max-w-sm font-serif text-2xl leading-snug text-soft">Nothing is filed until you have checked it.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
