/* Concept 06: a film in five scenes. Each fills the screen and plays when it arrives. */
import { motion, useInView, useScroll, useSpring } from 'framer-motion'
import { useRef, useState, type ReactNode } from 'react'
import { Guide } from '../components/character/Guide'
import { DOCTOR, EXPLAIN, go, HISTORY, LabBar, LIMITS, Note, PATIENT, QUESTIONS, ROWS, SAMPLE, START, STEPS, TRUST, yFor } from './shared'

const CREAM = '#f3ead9', LAV = '#b9a5cf', ROSE = '#c98f98', PLUM = '#33202f', DEEP = '#241420'
const serif = { fontFamily: '"Instrument Serif", Georgia, serif' }
const sans = { fontFamily: '"DM Sans Variable", system-ui, sans-serif' }

function Scene({ id, n, title, children, bg, dark = false }: { id: string; n: string; title: string; children: ReactNode; bg: string; dark?: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const on = useInView(ref, { amount: 0.45 })
  return (
    <section ref={ref} id={id} data-on={on} className="relative flex min-h-screen scroll-mt-0 items-center overflow-hidden px-5 py-24 sm:px-12" style={{ background: bg, color: dark ? CREAM : PLUM }}>
      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 lg:grid-cols-2">
        <motion.div initial={false} animate={{ opacity: on ? 1 : 0.15, y: on ? 0 : 30 }} transition={{ duration: 0.9 }}>
          <p className="text-[11px] tracking-[0.4em] uppercase opacity-70">Scene {n}</p>
          <h2 className="mt-4 text-[clamp(2.8rem,6.5vw,6rem)] leading-[0.95]" style={serif}>{title}</h2>
        </motion.div>
        <motion.div initial={false} animate={{ opacity: on ? 1 : 0, scale: on ? 1 : 0.94 }} transition={{ duration: 1, delay: 0.15 }}>{typeof children === 'function' ? null : children}</motion.div>
      </div>
    </section>
  )
}

const Bokeh = ({ items }: { items: [number, number, number, string][] }) => <>{items.map(([x, y, r, c], i) => <span key={i} aria-hidden className="pointer-events-none absolute rounded-full blur-2xl" style={{ left: `${x}%`, top: `${y}%`, width: r, height: r, background: c, opacity: 0.55 }} />)}</>

/** A printed report with a lens: numbers blurred, a beam that reads them, then plain words. */
function Paper({ blur = 0, beam = false, words = false }: { blur?: number; beam?: boolean; words?: boolean }) {
  return (
    <div className="relative mx-auto w-full max-w-md rotate-[-2deg] overflow-hidden bg-[#fffaf0] p-7 text-[#33202f] shadow-[0_50px_60px_-30px_rgba(0,0,0,.6)]" style={sans}>
      <p className="text-[10px] tracking-[0.2em] uppercase opacity-60">Blood report · sample · 14 November</p>
      <ul className="mt-4">
        {ROWS.map((r) => (
          <li key={r.name} className="grid grid-cols-[1fr_auto] items-baseline gap-4 border-b border-black/10 py-2.5">
            <span>{r.name}{words && <small className="block text-xs opacity-70">{r.flag ? 'Below the printed range' : 'Inside the printed range'}</small>}</span>
            <span className="tabular-nums transition-[filter] duration-1000" style={{ filter: `blur(${blur}px)`, fontWeight: r.flag ? 800 : 400, color: r.flag && words ? '#b4573f' : undefined }}>{r.value} <small className="opacity-50">({r.range})</small></span>
          </li>
        ))}
      </ul>
      {beam && <span aria-hidden className="cine-beam absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-[#e8a2ae]/50 to-transparent" />}
    </div>
  )
}

function Trend({ on }: { on: boolean }) {
  const pts = HISTORY.map((h, i) => `${40 + i * 120},${yFor(h.value, 220, 30)}`).join(' ')
  return (
    <svg viewBox="0 0 440 240" className="w-full" role="img" aria-label={`Vitamin D fell across four reports: ${HISTORY.map((h) => h.value).join(', ')}. Printed range 30 to 100.`}>
      <rect x="10" y={yFor(100, 220, 30)} width="420" height={yFor(30, 220, 30) - yFor(100, 220, 30)} fill={LAV} opacity=".25" />
      <text x="16" y={yFor(100, 220, 30) + 16} fontSize="11" fill={CREAM} opacity=".7">printed range 30–100</text>
      <motion.polyline fill="none" stroke={ROSE} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={pts} initial={false} animate={{ pathLength: on ? 1 : 0 }} transition={{ duration: 2 }} />
      {HISTORY.map((h, i) => <motion.g key={h.month} initial={false} animate={{ opacity: on ? 1 : 0 }} transition={{ delay: 0.5 + i * 0.5 }}><circle cx={40 + i * 120} cy={yFor(h.value, 220, 30)} r="6" fill={ROSE} /><text x={40 + i * 120} y={yFor(h.value, 220, 30) - 14} textAnchor="middle" fontSize="15" fill={CREAM}>{h.value}</text><text x={40 + i * 120} y="236" textAnchor="middle" fontSize="11" fill={CREAM} opacity=".7">{h.month}</text></motion.g>)}
    </svg>
  )
}

function Tubes() {
  return (
    <svg viewBox="0 0 220 120" className="pointer-events-none absolute right-6 bottom-6 hidden w-56 opacity-80 sm:block cine-float" aria-hidden>
      {[20, 70, 120].map((x, i) => <g key={x} transform={`rotate(${i * 8 - 8} ${x + 15} 60)`}><rect x={x} y="10" width="30" height="90" rx="15" fill="rgba(255,255,255,.18)" stroke="rgba(255,255,255,.55)" /><rect x={x + 3} y={50 - i * 8} width="24" height={47 + i * 8} rx="12" fill={['#c98f98', '#b9a5cf', '#e9c9a8'][i]} opacity=".85" /><rect x={x - 2} y="6" width="34" height="8" rx="4" fill="rgba(255,255,255,.5)" /></g>)}
      <path d="M180 70c-16 24-16 36 0 36s16-12 0-36z" fill="#e8a2ae" opacity=".85" />
    </svg>
  )
}

export default function Cinematic() {
  const { scrollYProgress } = useScroll()
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })
  const [lang, setLang] = useState<'en' | 'hi' | 'pa'>('en')
  const trendRef = useRef<HTMLDivElement>(null)
  const trendOn = useInView(trendRef, { amount: 0.4 })
  const scenes = [['s1', 'Confusion'], ['s2', 'Reading'], ['s3', 'Clarity'], ['s4', 'Pattern'], ['s5', 'Prepared']]
  return (
    <div className="min-h-screen overflow-x-clip pb-28" style={{ background: CREAM, color: PLUM, ...sans }}>
      <style>{`@keyframes cineBeam{0%{top:-4rem}100%{top:100%}} .cine-beam{animation:cineBeam 3.4s ease-in-out infinite}
        @keyframes cineFloat{50%{transform:translateY(-12px) rotate(2deg)}} .cine-float{animation:cineFloat 7s ease-in-out infinite}
        @media (prefers-reduced-motion:reduce){.cine-beam,.cine-float{animation:none}}`}</style>
      {/* the navigation is a film title bar with a running timeline and scene markers */}
      <header className="fixed inset-x-0 top-0 z-40 text-[#f3ead9] mix-blend-difference">
        <div className="flex items-center justify-between px-5 py-3 sm:px-10"><span className="text-2xl" style={serif}>MediQora</span>
          <nav aria-label="Scenes" className="hidden gap-5 text-[11px] tracking-[0.25em] uppercase md:flex">{scenes.map(([id, l], i) => <button key={id} onClick={() => go(id)} className="min-h-10 hover:underline">{i + 1} {l}</button>)}</nav>
          <a href={START} className="min-h-10 border border-current px-4 py-2 text-[11px] tracking-[0.25em] uppercase">Try it</a></div>
        <motion.div className="h-[3px] origin-left bg-current" style={{ scaleX: bar }} />
      </header>

      {/* title card */}
      <section className="relative flex min-h-screen items-end overflow-hidden px-5 pb-20 sm:px-12" style={{ background: `linear-gradient(180deg, ${DEEP}, #4a2b45 60%, #8a5766)`, color: CREAM }}>
        <Bokeh items={[[10, 20, 260, '#b9a5cf'], [70, 10, 340, '#c98f98'], [55, 55, 200, '#e9c9a8'], [85, 60, 280, '#6d4a8c']]} />
        <Tubes />
        <div className="relative mx-auto w-full max-w-7xl">
          <p className="text-[11px] tracking-[0.5em] uppercase opacity-70">A MediQora film in five scenes</p>
          <h1 className="mt-5 max-w-5xl text-[clamp(3rem,8.4vw,8rem)] leading-[0.93] tracking-[-0.02em]" style={serif}>A clearer way to understand what’s <em style={{ color: '#e8a2ae' }}>happening inside.</em></h1>
          <button onClick={() => go('s1')} className="mt-10 inline-flex min-h-12 items-center gap-3 border border-[#f3ead9]/60 px-8 text-[11px] tracking-[0.3em] uppercase hover:bg-[#f3ead9] hover:text-[#33202f]">Begin ↓</button>
        </div>
      </section>

      <Scene id="s1" n="1 of 5" title="The confusion of receiving a medical report." bg={`linear-gradient(135deg, #d9c8b0, #c8b4a6)`}>
        <div className="relative"><Bokeh items={[[0, 0, 160, '#fff']]} /><Paper blur={5} /><p className="mt-5 text-center text-sm italic opacity-75">Numbers, ranges, abbreviations. Nobody has said what they mean.</p></div>
      </Scene>
      <Scene id="s2" n="2 of 5" title="MediQora reads and interprets it." bg={`linear-gradient(135deg, #5b3a58, ${DEEP})`} dark>
        <div><Paper blur={0} beam /><p className="mt-5 text-center text-sm opacity-80">Two readers read each line. Where they disagree, you are asked to check the paper.</p></div>
      </Scene>
      <Scene id="s3" n="3 of 5" title="Complex results become understandable." bg={`linear-gradient(135deg, #efe0e0, #dccbe6)`}>
        <div><Paper words /><div role="tablist" aria-label="Language" className="mt-5 flex justify-center gap-2">{([['en', 'English'], ['hi', 'हिन्दी'], ['pa', 'ਪੰਜਾਬੀ']] as const).map(([id, l]) => <button key={id} role="tab" aria-selected={lang === id} onClick={() => setLang(id)} className={`min-h-10 rounded-full px-4 text-sm ${lang === id ? 'bg-[#33202f] text-[#f3ead9]' : 'border border-[#33202f]/40'}`}>{l}</button>)}</div><p lang={lang} className="mx-auto mt-4 max-w-md text-center text-lg leading-relaxed" aria-live="polite">{EXPLAIN[lang]}</p></div>
      </Scene>
      <Scene id="s4" n="4 of 5" title="Historical trends reveal patterns." bg={`linear-gradient(135deg, ${DEEP}, #3d2540)`} dark>
        <div ref={trendRef}><Trend on={trendOn} /><p className="mt-3 text-center text-sm opacity-80">Vitamin D across four reports. The other results stayed steady.</p></div>
      </Scene>
      <Scene id="s5" n="5 of 5" title="The patient arrives prepared for their doctor." bg={`linear-gradient(135deg, #f1dfd0, #e8c9c4)`}>
        <div className="grid items-end gap-4 sm:grid-cols-2"><Guide pose="note" viewBox="40 20 360 400" className="mx-auto w-3/4" aria-hidden /><ul className="space-y-3">{QUESTIONS.map((q) => <li key={q} className="bg-[#fffaf0] p-4 text-lg shadow-lg" style={serif}>{q}</li>)}</ul></div>
      </Scene>
      <div className="bg-[#e8c9c4] px-5 pb-6 text-center"><Note /></div>

      {/* after the film */}
      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-12">
        <h2 className="text-5xl sm:text-7xl" style={serif}>How it works</h2>
        <ol className="mt-10 grid gap-3 md:grid-cols-4">{STEPS.map(([t, d], i) => <li key={t} className="relative overflow-hidden border-x-[10px] border-dashed border-[#33202f] bg-[#fffaf0] p-6"><span className="text-5xl" style={{ ...serif, color: ROSE }}>{i + 1}</span><h3 className="mt-2 text-3xl" style={serif}>{t}</h3><p className="mt-2 text-sm">{d}</p></li>)}</ol>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-5 pb-24 sm:px-12 lg:grid-cols-2">
        <div className="p-8 sm:p-12" style={{ background: '#e4d4ee' }}><p className="text-[11px] tracking-[0.4em] uppercase">For patients</p><h2 className="mt-3 text-5xl" style={serif}>See the whole picture.</h2><ul className="mt-6 space-y-3">{PATIENT.map((p) => <li key={p} className="border-t border-[#33202f]/25 pt-3">{p}</li>)}</ul></div>
        <div className="p-8 text-[#f3ead9] sm:p-12" style={{ background: PLUM }}><p className="text-[11px] tracking-[0.4em] uppercase text-[#e8a2ae]">For doctors</p><h2 className="mt-3 text-5xl" style={serif}>A patient who arrives with the page.</h2><ul className="mt-6">{DOCTOR.map(([k, v]) => <li key={k} className="grid grid-cols-[7rem_1fr] gap-2 border-t border-white/25 py-3"><span className="text-xl" style={serif}>{k}</span><span className="opacity-85">{v}</span></li>)}</ul><p className="mt-4 text-sm opacity-70">Your judgement stays where it is. There is no clinician account yet.</p></div>
      </section>

      <section className="px-5 py-24 text-center sm:px-12" style={{ background: DEEP, color: CREAM }}>
        <p className="text-[11px] tracking-[0.5em] uppercase opacity-70">Privacy and trust · end credits</p>
        <dl className="mx-auto mt-10 max-w-2xl space-y-8">{TRUST.map(([t, d]) => <div key={t}><dt className="text-3xl" style={serif}>{t}</dt><dd className="mt-1 opacity-80">{d}</dd></div>)}</dl>
        <p className="mx-auto mt-10 max-w-xl text-sm opacity-70">{LIMITS}</p>
        <h2 className="mt-24 text-[clamp(3rem,8vw,7rem)] leading-[0.92]" style={serif}>Understand <em style={{ color: '#e8a2ae' }}>what is happening.</em></h2>
        <a href={START} className="mt-10 inline-flex min-h-12 items-center border border-[#f3ead9]/60 px-10 text-[11px] tracking-[0.3em] uppercase hover:bg-[#f3ead9] hover:text-[#33202f]">Get started</a>
        <p className="mt-16 text-xs opacity-60">MediQora · Medical information, made human. {SAMPLE}</p>
      </section>
      <LabBar current="cinematic" />
    </div>
  )
}
