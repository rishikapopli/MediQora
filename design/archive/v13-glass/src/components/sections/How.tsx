import { useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

/* The same page twice: as the lab printed it, and in plain words. Rows share a height so they line up. */
const ROWS = [
  { test: '25-OH Vitamin D', value: '18 ng/mL', range: '30–100', plain: 'Your vitamin D is below this lab’s range.' },
  { test: 'Haemoglobin', value: '12.6 g/dL', range: '12.0–15.5', plain: 'What carries oxygen: inside the range.' },
  { test: 'S. Ferritin', value: '22 ng/mL', range: '15–150', plain: 'Your iron store: inside, but lower than March.' },
  { test: 'TSH', value: '2.1 mIU/L', range: '0.4–4.0', plain: 'Your thyroid signal: inside the range.' },
  { note: 'Vit. D deficiency cannot be ruled out.', plain: 'They are not certain. It may be running low.' },
  { note: 'Adv: clinical correlation and follow-up.', plain: 'Show your doctor, and check again later.' },
]
const STEPS = ['Photograph your report', 'Check what was read', 'Read it in plain words', 'Take your questions along']
const clamp = (v: number) => Math.min(96, Math.max(4, v))
const rowY = (i: number) => 24 + i * 13.2

function Page({ plain, under = 50 }: { plain?: boolean; under?: number }) {
  return (
    <div className={`flex h-full flex-col ${plain ? 'bg-plum text-porcelain' : 'bg-card text-plum'}`}>
      <div className="flex h-[17%] items-center justify-between border-b-2 border-current px-5 sm:px-10">
        <p className="font-serif text-3xl sm:text-4xl">Blood test</p>
        <p className="text-right text-[0.65rem] tracking-[0.18em] uppercase opacity-70">Sample lab<br />14 November</p>
      </div>
      {ROWS.map((r) => (
        <div key={r.plain} className="relative flex h-[13.2%] items-center border-b border-current/15 px-5 sm:px-10">
          {plain ? (
            /* each sentence stays centred under the glass, so it can be read whole */
            <p className="absolute w-[11.5rem] -translate-x-1/2 text-center font-serif text-lg leading-[1.05] text-balance sm:w-[17rem] sm:text-[1.7rem]" style={{ left: `clamp(7rem, ${under}%, 100% - 7rem)` }}>{r.plain}</p>
          ) : r.note ? (
            <p className="font-mono text-xs text-soft sm:text-base">{r.note}</p>
          ) : (
            <p className="grid w-full grid-cols-[1.4fr_1fr_auto] items-baseline gap-3 font-mono text-xs sm:text-base">
              <span>{r.test}</span>
              <strong>{r.value}</strong>
              <span className="text-muted">{r.range}</span>
            </p>
          )}
        </div>
      ))}
    </div>
  )
}

export function How() {
  const sheet = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const [at, setAt] = useState({ x: 50, y: rowY(0) })
  const [touched, setTouched] = useState(false)
  const [all, setAll] = useState(false)
  const still = useReducedMotion()

  // Drifts down the page by itself until someone takes hold of it.
  useEffect(() => {
    if (still || touched) return
    let i = 0
    const t = setInterval(() => {
      i = (i + 1) % ROWS.length
      setAt({ x: 50, y: rowY(i) })
    }, 2600)
    return () => clearInterval(t)
  }, [still, touched])

  const moveTo = (e: PointerEvent) => {
    const b = sheet.current!.getBoundingClientRect()
    setTouched(true)
    setAt({ x: clamp(((e.clientX - b.left) / b.width) * 100), y: clamp(((e.clientY - b.top) / b.height) * 100) })
  }
  const keys = (e: KeyboardEvent) => {
    const step = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, -13.2], ArrowDown: [0, 13.2] }[e.key]
    if (!step) return
    e.preventDefault()
    setTouched(true)
    setAt((p) => ({ x: clamp(p.x + step[0]), y: clamp(p.y + step[1]) }))
  }
  const glide = touched ? '' : 'transition-all duration-700 ease-in-out'
  // The glass stops short of the edges, so the sentence under it never gets cut off.
  const x = `clamp(7rem, ${at.x}%, 100% - 7rem)`

  return (
    <section id="how" className="overflow-hidden bg-[#ead9c9] py-14 lg:py-16">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <h2 className="text-[clamp(2.6rem,4.8vw,4.5rem)] leading-[0.98] tracking-[-0.02em]">Move the glass. <em className="text-emph">Watch it make sense.</em></h2>
          <button type="button" aria-pressed={all} onClick={() => setAll(!all)} className="min-h-11 rounded-full border border-plum px-6 text-sm font-semibold hover:bg-plum hover:text-porcelain">{all ? 'Give me the glass back' : 'Show the whole page plainly'}</button>
        </div>

        {/* the sheet on the desk */}
        <div
          ref={sheet}
          onPointerMove={(e) => (e.pointerType === 'mouse' || dragging.current) && moveTo(e)}
          onPointerDown={moveTo}
          className="relative mx-auto mt-8 h-[31rem] max-w-5xl select-none [--r:7rem] sm:h-[34rem] sm:[--r:11rem]"
        >
          <span aria-hidden className="absolute inset-0 translate-x-3 translate-y-3 rotate-[1.2deg] bg-porcelain/70" />
          <div className="relative h-full overflow-hidden shadow-lift">
            <Page />
            <div className={`absolute inset-0 ${glide}`} style={{ clipPath: all ? 'circle(150% at 50% 50%)' : `circle(var(--r) at ${x} ${at.y}%)`, transition: all ? 'clip-path .7s ease' : undefined }}>
              <Page plain under={all ? 50 : at.x} />
            </div>
          </div>

          {!all && (
            <div
              role="slider" tabIndex={0} aria-label="Reading glass. Use the arrow keys to move it." aria-valuenow={Math.round(at.y)} aria-valuemin={4} aria-valuemax={96}
              onKeyDown={keys}
              onPointerDown={(e) => {
                dragging.current = true
                e.currentTarget.setPointerCapture(e.pointerId)
              }}
              onPointerUp={() => (dragging.current = false)}
              onPointerCancel={() => (dragging.current = false)}
              className={`absolute h-[calc(var(--r)*2)] w-[calc(var(--r)*2)] -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none rounded-full border-[10px] border-coral shadow-[0_18px_40px_-12px_rgb(36_26_45/.55),inset_0_0_30px_rgb(255_255_255/.25)] active:cursor-grabbing ${glide}`}
              style={{ left: x, top: `${at.y}%` }}
            >
              <span aria-hidden className="absolute top-[86%] left-[86%] h-5 w-24 origin-left rotate-45 rounded-full bg-plum-deep shadow-lift sm:w-32" />
            </div>
          )}
        </div>

        <ol className="mt-10 grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s} className="flex items-baseline gap-3 border-t border-plum/30 pt-3">
              <span className="font-serif text-2xl text-emph italic">{i + 1}</span>
              <span className="font-semibold">{s}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
