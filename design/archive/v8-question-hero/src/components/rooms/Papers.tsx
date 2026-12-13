import { useState } from 'react'
import { RoomHead } from './RoomHead'

export function Papers() {
  const [done, setDone] = useState(false)
  return (
    <section id="papers" className="bg-porcelain py-24 lg:py-32">
      <div className="wrap">
        <RoomHead no="1" title={<>Bring them <em className="text-emph">as they are.</em></>}>
          Creased, tilted or photographed on the kitchen table. MediQora reads the page and checks with you about anything it is unsure of.
        </RoomHead>
        <div className="mt-16 flex flex-col items-center">
          <div aria-live="polite" className="relative grid min-h-64 w-full max-w-md place-items-center">
            {done ? (
              <div key="clean" className="fade-in w-full rounded-3xl bg-card p-8 shadow-lift">
                <p className="font-serif text-3xl">All read.</p>
                <ul className="mt-4 space-y-3 text-lg">
                  <li>✓ Who wrote it: your clinic</li>
                  <li>✓ When: November</li>
                  <li className="rounded-xl bg-blush px-3 py-2">One word was smudged. Can you check it?</li>
                </ul>
              </div>
            ) : (
              <div aria-label="A creased sample page" role="img" className="h-64 w-52 -rotate-6 rounded-md bg-[linear-gradient(105deg,#fffdf9_44%,#e4dcd0_50%,#fbf8f2_56%)] p-6 shadow-lift">
                {[90, 70, 85, 60, 80, 50].map((w, i) => <span key={i} className="mb-4 block h-2.5 rounded-full bg-lavender" style={{ width: `${w}%` }} />)}
              </div>
            )}
          </div>
          <button type="button" onClick={() => setDone(!done)} className="mt-8 min-h-12 rounded-full bg-plum px-7 text-sm font-semibold text-porcelain hover:bg-plum-soft">{done ? 'Crumple it again' : 'Read this page'}</button>
        </div>
      </div>
    </section>
  )
}
