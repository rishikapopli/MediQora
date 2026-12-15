/* Concept 05: an expressive studio page. Big type, odd angles, a report that assembles itself. */
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { DOCTOR, EXPLAIN, go, HISTORY, LabBar, LIMITS, Note, PATIENT, QUESTIONS, Reveal, ROWS, SAMPLE, START, STEPS, TRUST } from './shared'

const IVORY = '#fbf3e8', PEACH = '#f4cdb6', LILAC = '#cdbfe6', PLUM = '#2a1736', CHAMP = '#c9a96a'
const serif = { fontFamily: '"Instrument Serif", Georgia, serif' }
const glass = 'border border-white/70 bg-white/45 backdrop-blur-xl shadow-[0_20px_40px_-20px_rgba(42,23,54,.45)]'

/* Each fragment has a messy place and a tidy place, both in percent of the board. */
const FRAGS = [
  { t: 'Haemoglobin', v: '12.6', note: 'inside 12.0–15.5', from: { left: '62%', top: '4%', rotate: 22 }, to: { left: '0%', top: '4%', rotate: 0 } },
  { t: 'TSH', v: '2.1', note: 'inside 0.4–4.0', from: { left: '8%', top: '62%', rotate: -18 }, to: { left: '33%', top: '4%', rotate: 0 } },
  { t: 'Ferritin', v: '22', note: 'inside 15–150, falling', from: { left: '70%', top: '70%', rotate: 12 }, to: { left: '0%', top: '40%', rotate: 0 } },
  { t: 'Vitamin D', v: '18', note: 'below 30–100', from: { left: '30%', top: '30%', rotate: -8 }, to: { left: '33%', top: '40%', rotate: 0 }, hot: true },
] as const

function Assemble() {
  const [done, setDone] = useState(false)
  useEffect(() => { const t = setTimeout(() => setDone(true), 900); return () => clearTimeout(t) }, [])
  return (
    <div className="relative mx-auto w-full max-w-2xl">
      <div className="relative h-[400px] sm:h-[330px]" role="group" aria-label="A report that assembles into a summary">
        {FRAGS.map((f, i) => (
          <motion.div key={f.t} initial={f.from} animate={done ? f.to : f.from} transition={{ type: 'spring', stiffness: 60, damping: 14, delay: i * 0.1 }} className={`absolute w-[31%] px-4 py-3 ${glass} ${'hot' in f ? '!bg-[#f4cdb6]/80' : ''}`} style={{ borderRadius: 18 }}>
            <p className="text-[10px] tracking-[0.2em] uppercase opacity-70">{f.t}</p>
            <p className="text-3xl leading-none sm:text-4xl" style={serif}>{f.v}</p>
            <p className="mt-1 text-xs">{f.note}</p>
          </motion.div>
        ))}
        <motion.div animate={{ opacity: done ? 1 : 0, x: done ? 0 : 40 }} transition={{ delay: 0.7, duration: 0.7 }} className={`absolute top-[4%] right-0 w-[32%] p-4 ${glass}`} style={{ borderRadius: 22 }}>
          <p className="text-[10px] tracking-[0.2em] uppercase" style={{ color: '#8a6d2e' }}>Summary</p>
          <p className="mt-2 text-lg leading-snug" style={serif}>Three results sit inside their ranges. One is below, and has been falling.</p>
          <svg viewBox="0 0 120 50" className="mt-3 w-full" aria-hidden><polyline fill="none" stroke={PLUM} strokeWidth="2" points={HISTORY.map((h, i) => `${8 + i * 34},${46 - h.value * 1.1}`).join(' ')} />{HISTORY.map((h, i) => <circle key={i} cx={8 + i * 34} cy={46 - h.value * 1.1} r="3" fill={i === 3 ? '#c4573f' : PLUM} />)}</svg>
        </motion.div>
      </div>
      <div className="mt-2 flex items-center justify-between text-xs"><Note /><button onClick={() => { setDone(false); setTimeout(() => setDone(true), 700) }} className="min-h-10 rounded-full border border-[#2a1736] px-4 hover:bg-[#2a1736] hover:text-[#fbf3e8]">Take it apart again</button></div>
    </div>
  )
}

function Cards() {
  const cards = [
    { k: 'Read', c: PEACH, body: <><p className="text-sm opacity-70">Original, 14 November</p><ul className="mt-3">{ROWS.map((r) => <li key={r.name} className="flex justify-between border-b border-black/10 py-1.5 text-sm"><span>{r.name}</span><b>{r.value}</b></li>)}</ul></> },
    { k: 'Explain', c: LILAC, body: <p className="text-lg leading-relaxed" style={serif}>{EXPLAIN.en}</p> },
    { k: 'Prepare', c: '#efe0bd', body: <ul className="space-y-3 text-lg" style={serif}>{QUESTIONS.map((q) => <li key={q}>— {q}</li>)}</ul> },
  ]
  const [order, setOrder] = useState([0, 1, 2])
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="relative mx-auto h-[420px] w-full max-w-sm">
        <AnimatePresence>
          {order.map((idx, pos) => { const c = cards[idx]; return (
            <motion.button key={c.k} layout onClick={() => pos === 0 && setOrder((o) => [...o.slice(1), o[0]])} aria-label={pos === 0 ? `${c.k} card. Press to see the next one.` : undefined} tabIndex={pos === 0 ? 0 : -1} className="absolute inset-x-0 top-0 h-[360px] cursor-pointer rounded-[28px] p-7 text-left shadow-[0_28px_40px_-22px_rgba(42,23,54,.6)]" style={{ background: c.c, zIndex: 10 - pos }} animate={{ y: pos * 22, scale: 1 - pos * 0.05, rotate: pos * (pos % 2 ? 3 : -3) }} transition={{ type: 'spring', stiffness: 200, damping: 22 }}>
              <span className="rounded-full border border-black/25 px-3 py-1 text-[10px] tracking-[0.2em] uppercase">{c.k}</span>
              <div className="mt-5">{c.body}</div>
            </motion.button>) })}
        </AnimatePresence>
      </div>
      <div><h2 className="text-[clamp(2.8rem,6vw,5.4rem)] leading-[0.95]" style={serif}>Three cards. <em>One page</em> you can use.</h2><p className="mt-4 max-w-md text-lg">Press the top card to move it to the back. Each is what MediQora produces from a single report.</p></div>
    </div>
  )
}

export default function Atelier() {
  const [menu, setMenu] = useState(false)
  const items = [['demo', 'Cards'], ['how', 'Process'], ['patients', 'Patients'], ['doctors', 'Doctors'], ['trust', 'Privacy']]
  const jump = (id: string) => { setMenu(false); setTimeout(() => go(id), 50) }
  return (
    <div className="relative min-h-screen overflow-x-clip pb-28" style={{ background: `linear-gradient(160deg, ${IVORY} 30%, #f6dfd0 70%, #e7dcf3)`, color: PLUM, fontFamily: '"DM Sans Variable", system-ui, sans-serif' }}>
      {/* sculptural glass objects */}
      {[['-left-24 top-40 h-72 w-72', 'radial-gradient(circle at 30% 25%, #fff, rgba(205,191,230,.7) 40%, rgba(205,191,230,.1) 70%)'], ['right-[-6rem] top-[40rem] h-96 w-96', 'radial-gradient(circle at 35% 30%, #fff, rgba(244,205,182,.8) 40%, rgba(244,205,182,.1) 70%)'], ['left-1/3 top-[95rem] h-60 w-60', 'radial-gradient(circle at 30% 30%, #fff, rgba(201,169,106,.5) 40%, rgba(201,169,106,.05) 70%)']].map(([c, bg], i) => <span key={i} aria-hidden className={`pointer-events-none absolute rounded-full ${c}`} style={{ background: bg, boxShadow: 'inset -14px -18px 30px rgba(42,23,54,.12)' }} />)}

      <header className="relative z-30 flex items-start justify-between px-5 pt-5 sm:px-10">
        <span className="text-4xl" style={serif}>MediQora<sup className="ml-1 text-xs" style={{ color: CHAMP }}>studio</sup></span>
        <button onClick={() => setMenu(true)} aria-haspopup="dialog" className="min-h-11 rounded-full border border-[#2a1736] px-6 text-sm tracking-[0.18em] uppercase hover:bg-[#2a1736] hover:text-[#fbf3e8]">Index</button>
      </header>
      <AnimatePresence>
        {menu && (
          <motion.div role="dialog" aria-modal="true" aria-label="Index" initial={{ clipPath: 'circle(0% at 95% 4%)' }} animate={{ clipPath: 'circle(150% at 95% 4%)' }} exit={{ clipPath: 'circle(0% at 95% 4%)' }} transition={{ duration: 0.6 }} className="fixed inset-0 z-[90] flex flex-col justify-center px-8 sm:px-20" style={{ background: PLUM, color: IVORY }}>
            <button onClick={() => setMenu(false)} autoFocus className="absolute top-5 right-5 min-h-11 rounded-full border border-white/40 px-6 text-sm tracking-[0.18em] uppercase sm:right-10">Close</button>
            {items.map(([id, l], i) => <button key={id} onClick={() => jump(id)} className="w-fit text-left text-[clamp(3rem,10vw,8rem)] leading-[1] italic hover:text-[#c9a96a]" style={{ ...serif, marginLeft: `${i * 4}vw` }}>{l}</button>)}
            <a href={START} className="mt-6 w-fit text-sm tracking-[0.18em] uppercase underline">Open the real app</a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* the hero breaks the left/right habit: words are scattered across the whole width, the assembling report sits among them */}
      <section className="relative mx-auto max-w-7xl px-5 pt-10 pb-24 sm:px-10">
        <h1 className="pointer-events-none relative z-0 text-[clamp(4rem,12.5vw,11.5rem)] leading-[0.8] tracking-[-0.04em]" style={serif}>
          <span className="block">Complexity,</span>
          <span className="block pl-[18vw] italic" style={{ color: '#a8854a' }}>made</span>
          <span className="block text-right">human.</span>
        </h1>
        <div className="relative z-10 mt-2 ml-auto max-w-[min(100%,640px)] md:mt-8 md:mr-[6vw]"><Assemble /></div>
        <p className="mt-6 max-w-sm text-base sm:ml-[4vw]">A printed blood report, read, set beside the lab’s own ranges and explained in English, Hindi or Punjabi.</p>
        <a href={START} className="mt-6 inline-flex min-h-12 items-center rounded-full bg-[#2a1736] px-8 font-semibold text-[#fbf3e8] sm:ml-[4vw]">Get started</a>
      </section>

      <section id="demo" className="mx-auto max-w-7xl scroll-mt-10 px-5 py-20 sm:px-10"><Cards /></section>

      <section id="how" className="mx-auto max-w-7xl scroll-mt-10 px-5 py-20 sm:px-10">
        <h2 className="text-[clamp(3rem,9vw,8rem)] leading-[0.85]" style={serif}>The <em style={{ color: '#a8854a' }}>process</em></h2>
        <ol className="mt-12">{STEPS.map(([t, d], i) => <Reveal key={t} delay={60}><li className="grid items-baseline gap-2 border-t border-[#2a1736]/30 py-6 md:grid-cols-[18vw_1fr_2fr]" style={{ paddingLeft: `${(i % 2) * 6}vw` }}><span className="text-[clamp(4rem,10vw,9rem)] leading-none" style={{ ...serif, color: CHAMP }}>{i + 1}</span><h3 className="text-4xl" style={serif}>{t}</h3><p className="max-w-lg text-lg">{d}</p></li></Reveal>)}</ol>
      </section>

      <section id="patients" className="relative mx-auto max-w-7xl scroll-mt-10 px-5 py-24 sm:px-10">
        <p className="text-xs tracking-[0.25em] uppercase">For patients</p>
        <p className="mt-6 max-w-5xl text-[clamp(2.2rem,5.5vw,5rem)] leading-[1.02]" style={serif}>“{PATIENT[0]}.” <span className="opacity-40">{PATIENT[1]}.</span> <em>{PATIENT[2]}.</em></p>
        <div className="mt-10 flex flex-wrap gap-3">{PATIENT.slice(3).concat(['Your own range, never ours']).map((p, i) => <span key={p} className={`${glass} rounded-full px-6 py-3`} style={{ transform: `rotate(${i * 2 - 2}deg)` }}>{p}</span>)}</div>
      </section>

      <section id="doctors" className="mx-auto max-w-7xl scroll-mt-10 px-5 py-24 sm:px-10">
        <div className="relative rounded-[40px] p-8 sm:p-14" style={{ background: PLUM, color: IVORY }}>
          <p className="text-xs tracking-[0.25em] uppercase text-[#c9a96a]">For doctors</p>
          <h2 className="mt-4 max-w-4xl text-[clamp(2.8rem,7vw,6.2rem)] leading-[0.92]" style={serif}>A patient who arrives <em className="text-[#f4cdb6]">with the page.</em></h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">{DOCTOR.map(([k, v], i) => <div key={k} className="rounded-3xl border border-white/20 bg-white/10 p-6" style={{ marginTop: i * 24 }}><h3 className="text-3xl" style={serif}>{k}</h3><p className="mt-2 text-sm opacity-85">{v}</p></div>)}</div>
          <p className="mt-10 text-sm opacity-70">Your judgement stays where it is. There is no clinician account yet.</p>
        </div>
      </section>

      <section id="trust" className="mx-auto max-w-7xl scroll-mt-10 px-5 py-24 sm:px-10">
        <h2 className="max-w-4xl text-[clamp(2.8rem,7vw,6rem)] leading-[0.92]" style={serif}>Private <em>by design</em>, and plain about limits.</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2">{TRUST.map(([t, d], i) => <div key={t} className={`${glass} p-7`} style={{ borderRadius: 28, transform: `translateY(${i % 2 ? 24 : 0}px)` }}><h3 className="text-3xl" style={serif}>{t}</h3><p className="mt-2">{d}</p></div>)}</div>
        <p className="mt-14 max-w-xl text-sm opacity-80">{LIMITS}</p>
      </section>

      <section className="px-5 py-28 text-center"><h2 className="text-[clamp(3.5rem,12vw,11rem)] leading-[0.85]" style={serif}>Make it <em style={{ color: '#a8854a' }}>human.</em></h2><a href={START} className="mt-10 inline-flex min-h-12 items-center rounded-full border border-[#2a1736] px-10 hover:bg-[#2a1736] hover:text-[#fbf3e8]">Get started</a></section>
      <footer className="mx-auto max-w-7xl border-t border-[#2a1736]/25 px-5 py-8 text-sm sm:px-10"><p>MediQora · Medical information, made human. {SAMPLE}</p></footer>
      <LabBar current="atelier" />
    </div>
  )
}
