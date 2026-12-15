/* Concept 03: a gallery you walk through by scrolling. Four exhibits, one at a time, in a lot of white space. */
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { useRef, useState } from 'react'
import { D, DOCTOR, EXPLAIN, go, HISTORY, LabBar, LIMITS, PATIENT, QUESTIONS, ROWS, SAMPLE, START, STEPS, TRUST, Reveal } from './shared'

const WHITE = '#f4f0ea', STONE = '#d8d0c4', LILAC = '#b9a6c9', TERRA = '#b4573f', AUB = '#2d1b2e'
const didot = { fontFamily: '"Bodoni 72", "Didot", "Instrument Serif", Georgia, serif' }
const sans = { fontFamily: '"Avenir Next", "DM Sans Variable", system-ui, sans-serif' }

const EXHIBITS = [
  { n: '01', title: 'The Report', line: 'A printed page, read carefully.', plaque: 'Blood report, 14 November. Four results read from a photo or a PDF. Any value the two readers disagree on is shown as unable to determine, and you correct it from the paper.' },
  { n: '02', title: 'The Interpretation', line: 'Each result, set beside its own range.', plaque: 'Each value is compared with the range your lab printed. The words are in English, Hindi or Punjabi. The AI is used only if you allow it, and it explains. It does not diagnose.' },
  { n: '03', title: 'The Pattern', line: 'One result is a dot. Four are a direction.', plaque: 'Vitamin D on four dates: 34, 28, 23, 18 ng/mL. Haemoglobin and TSH stayed steady. Ferritin slipped, still inside its range.' },
  { n: '04', title: 'The Questions', line: 'Arrive with what you want to ask.', plaque: 'Questions are written down before the visit and kept with the trend, so the conversation starts from the page.' },
]

function Stage({ i }: { i: number }) {
  return (
    <div className="relative mx-auto flex h-[48vh] w-full max-w-xl items-end justify-center">
      <div aria-hidden className="absolute inset-x-0 top-0 mx-auto h-full w-[80%] [clip-path:polygon(35%_0,65%_0,100%_100%,0_100%)]" style={{ background: 'linear-gradient(rgba(255,252,245,.9),rgba(255,252,245,0))' }} />
      {i === 0 && (
        <motion.article initial={{ y: 30, rotate: -4, opacity: 0 }} animate={{ y: [0, -10, 0], rotate: -2, opacity: 1 }} transition={{ y: { repeat: Infinity, duration: 7, ease: 'easeInOut' }, opacity: { duration: 0.6 } }} className="relative mb-6 w-72 bg-white p-6 shadow-[0_40px_50px_-20px_rgba(45,27,46,.4)]" style={sans}>
          <p className="text-[10px] tracking-[0.2em] uppercase opacity-60">Blood report · sample</p>
          <ul className="mt-3 text-sm">{ROWS.map((r) => <li key={r.name} className="flex justify-between border-b border-stone-200 py-1.5"><span>{r.name}</span><b>{r.value}</b></li>)}</ul>
        </motion.article>
      )}
      {i === 1 && (
        <div className="relative mb-6 grid gap-3">
          <motion.div initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="w-72 bg-white p-5 shadow-2xl" style={sans}><p className="text-[10px] tracking-[0.2em] uppercase opacity-60">Vitamin D</p><p className="text-5xl" style={didot}>{D.value}<span className="text-base"> {D.unit}</span></p><p className="mt-1 text-xs">Printed range 30–100</p></motion.div>
          <motion.p initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.15 }} className="ml-10 w-72 border-l-2 pl-4 text-sm leading-relaxed" style={{ borderColor: TERRA, ...sans }}>{EXPLAIN.en}</motion.p>
        </div>
      )}
      {i === 2 && (
        <div className="relative mb-6 flex items-end gap-5">
          {HISTORY.map((h, k) => (
            <motion.div key={h.month} initial={{ height: 0 }} animate={{ height: h.value * 4.6 }} transition={{ delay: k * 0.12, duration: 0.8 }} className="relative w-16 rounded-t-[999px]" style={{ background: k === 3 ? TERRA : `linear-gradient(90deg, ${LILAC}, #e5dbee, ${LILAC})`, boxShadow: '0 20px 20px -12px rgba(45,27,46,.5)' }} role="img" aria-label={`${h.date}: ${h.value}`}>
              <span className="absolute -top-6 left-0 right-0 text-center text-sm" style={sans}>{h.value}</span>
              <span className="absolute -bottom-6 left-0 right-0 text-center text-xs opacity-70" style={sans}>{h.month}</span>
            </motion.div>
          ))}
        </div>
      )}
      {i === 3 && (
        <div className="relative mb-6 grid gap-3">
          {QUESTIONS.map((q, k) => <motion.p key={q} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: k * 0.12 }} className="w-80 border-[6px] border-white bg-[#efe9df] px-5 py-4 text-lg shadow-xl" style={{ ...didot, marginLeft: k * 18 }}>{q}</motion.p>)}
        </div>
      )}
      <div aria-hidden className="absolute bottom-0 h-6 w-[85%] rounded-[50%] bg-black/15 blur-md" />
    </div>
  )
}

function Exhibition() {
  const ref = useRef<HTMLDivElement>(null)
  const [i, setI] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', (p) => setI(Math.min(3, Math.max(0, Math.floor(p * 4)))))
  const visit = (k: number) => { const el = ref.current; if (el) window.scrollTo({ top: el.offsetTop + (k * (el.offsetHeight - innerHeight)) / 3.01 + 4 }) }
  const e = EXHIBITS[i]
  return (
    <div ref={ref} id="exhibits" className="relative h-[420vh]">
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden px-5 sm:px-10">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <AnimatePresence mode="wait">
            <motion.div key={i} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }} transition={{ duration: 0.4 }}>
              <p className="text-sm tracking-[0.3em]" style={{ color: TERRA, ...sans }}>EXHIBIT {e.n}</p>
              <h2 className="mt-3 text-[clamp(2.6rem,7vw,6rem)] leading-[0.95]" style={didot}>{e.title}</h2>
              <p className="mt-3 text-xl italic" style={didot}>{e.line}</p>
              <p className="mt-6 max-w-md border-t border-[#2d1b2e]/30 pt-4 text-sm leading-relaxed" style={sans}>{e.plaque}</p>
            </motion.div>
          </AnimatePresence>
          <AnimatePresence mode="wait"><motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}><Stage i={i} /></motion.div></AnimatePresence>
        </div>
        <nav aria-label="Exhibits" className="absolute top-1/2 left-3 hidden -translate-y-1/2 flex-col gap-3 sm:flex">
          {EXHIBITS.map((x, k) => <button key={x.n} onClick={() => visit(k)} aria-current={k === i} className="flex min-h-10 items-center gap-2 text-xs" style={sans}><span className="h-px transition-all" style={{ width: k === i ? 36 : 14, background: AUB }} />{x.n}</button>)}
        </nav>
        <div className="absolute inset-x-5 bottom-20 flex gap-1 sm:hidden">{EXHIBITS.map((x, k) => <button key={x.n} aria-label={`Exhibit ${x.n}`} onClick={() => visit(k)} className="h-6 flex-1"><span className="block h-0.5" style={{ background: k === i ? AUB : STONE }} /></button>)}</div>
        <p className="absolute right-6 bottom-6 hidden text-xs opacity-60 sm:block" style={sans}>Scroll to move through the rooms.</p>
      </div>
    </div>
  )
}

export default function Museum() {
  return (
    <div className="min-h-screen overflow-x-clip pb-28" style={{ background: WHITE, color: AUB, ...sans }}>
      {/* a thin top bar: wordmark centred, a floor plan on the left */}
      <header className="fixed inset-x-0 top-0 z-40 grid grid-cols-3 items-center px-5 py-4 mix-blend-multiply sm:px-10">
        <button onClick={() => go('exhibits')} className="justify-self-start text-xs tracking-[0.2em] uppercase hover:underline">Exhibits</button>
        <span className="justify-self-center text-2xl" style={didot}>MediQora</span>
        <nav className="flex items-center gap-5 justify-self-end text-xs tracking-[0.2em] uppercase"><button className="hidden hover:underline sm:inline" onClick={() => go('visit')}>Visit</button><button className="hidden hover:underline sm:inline" onClick={() => go('curators')}>Doctors</button><button className="hover:underline" onClick={() => go('care')}>Privacy</button></nav>
      </header>

      <section className="relative flex min-h-screen flex-col items-center justify-center px-5 text-center">
        <div aria-hidden className="absolute top-0 left-1/2 h-[70vh] w-[60vw] -translate-x-1/2 [clip-path:polygon(40%_0,60%_0,100%_100%,0_100%)]" style={{ background: 'linear-gradient(rgba(255,255,255,.9),rgba(244,240,234,0))' }} />
        <p className="relative text-xs tracking-[0.4em] uppercase opacity-70">Now showing · your health</p>
        <h1 className="relative mt-6 max-w-5xl text-[clamp(3.4rem,11vw,10rem)] leading-[0.88] tracking-[-0.03em]" style={didot}>Every result has <em style={{ color: TERRA }}>a story.</em></h1>
        <p className="relative mt-8 max-w-md text-base opacity-80">Four exhibits that show how MediQora reads, explains and prepares. Scroll to enter.</p>
        <motion.span aria-hidden animate={{ y: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 2.4 }} className="relative mt-10 text-2xl">↓</motion.span>
      </section>

      <Exhibition />

      <section id="visit" className="mx-auto max-w-6xl scroll-mt-10 px-5 py-28 sm:px-10">
        <p className="text-xs tracking-[0.3em] uppercase" style={{ color: TERRA }}>How a visit works</p>
        <div className="mt-8 grid gap-px bg-[#2d1b2e]/20 sm:grid-cols-2 lg:grid-cols-4">{STEPS.map(([t, d], k) => <Reveal key={t} delay={k * 80} className="bg-[#f4f0ea]"><div className="h-full p-7"><span className="text-5xl" style={{ ...didot, color: LILAC }}>{k + 1}</span><h3 className="mt-6 text-3xl" style={didot}>{t}</h3><p className="mt-3 text-sm leading-relaxed">{d}</p></div></Reveal>)}</div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-12 px-5 py-28 sm:px-10 lg:grid-cols-2">
        <div><p className="text-xs tracking-[0.3em] uppercase" style={{ color: TERRA }}>For patients</p><h2 className="mt-4 text-[clamp(2.6rem,6vw,5rem)] leading-[0.95]" style={didot}>The gallery is <em>yours.</em></h2></div>
        <ul>{PATIENT.map((p, k) => <li key={p} className="flex gap-5 border-t border-[#2d1b2e]/25 py-5 text-lg"><span className="w-8 text-sm" style={{ color: TERRA }}>0{k + 1}</span>{p}</li>)}</ul>
      </section>

      <section id="curators" className="scroll-mt-10 py-28" style={{ background: '#2d1b2e', color: WHITE }}>
        <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-10 lg:grid-cols-2">
          <div><p className="text-xs tracking-[0.3em] uppercase text-[#e0a590]">For doctors</p><h2 className="mt-4 text-[clamp(2.6rem,6vw,5rem)] leading-[0.95]" style={didot}>A patient who arrives <em className="text-[#e0a590]">with the page.</em></h2><p className="mt-6 max-w-md opacity-80">Your judgement stays where it is. MediQora does not diagnose or advise treatment. There is no clinician account yet.</p></div>
          <ul>{DOCTOR.map(([k, v]) => <li key={k} className="grid grid-cols-[8rem_1fr] gap-4 border-t border-white/25 py-5"><span className="text-2xl" style={didot}>{k}</span><span className="opacity-85">{v}</span></li>)}</ul>
        </div>
      </section>

      <section id="care" className="mx-auto max-w-6xl scroll-mt-10 px-5 py-28 sm:px-10">
        <p className="text-xs tracking-[0.3em] uppercase" style={{ color: TERRA }}>Privacy and trust</p>
        <h2 className="mt-4 max-w-3xl text-[clamp(2.6rem,6vw,5rem)] leading-[0.95]" style={didot}>Handled with <em>care</em>, and honest about limits.</h2>
        <div className="mt-10 grid gap-10 sm:grid-cols-2">{TRUST.map(([t, d]) => <div key={t}><h3 className="text-3xl" style={didot}>{t}</h3><p className="mt-2 max-w-sm">{d}</p></div>)}</div>
        <p className="mt-10 max-w-xl text-sm opacity-75">{LIMITS}</p>
      </section>

      <section className="px-5 py-28 text-center"><h2 className="mx-auto max-w-3xl text-[clamp(3rem,8vw,7rem)] leading-[0.92]" style={didot}>Come in and <em style={{ color: TERRA }}>look.</em></h2><a href={START} className="mt-10 inline-flex min-h-12 items-center border border-[#2d1b2e] px-10 text-sm tracking-[0.2em] uppercase hover:bg-[#2d1b2e] hover:text-[#f4f0ea]">Get started</a></section>
      <footer className="mx-auto max-w-6xl border-t border-[#2d1b2e]/25 px-5 py-8 text-xs sm:px-10"><p>MediQora · Medical information, made human. {SAMPLE}</p></footer>
      <LabBar current="museum" />
    </div>
  )
}
