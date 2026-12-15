/* Concept 01: a night-sky view of personal health data. Glass panels, orbits, no neon. */
import { motion } from 'framer-motion'
import { useState } from 'react'
import { D, DOCTOR, EXPLAIN, go, HISTORY, LANG, LabBar, Note, PATIENT, QUESTIONS, Reveal, ROWS, START, STEPS, TRUST, LIMITS, type Lang } from './shared'

const INK = '#f6efe4', PLUM = '#1d1226', LAV = '#b9a6e0', CORAL = '#e8836b'
const serif = { fontFamily: '"Instrument Serif", Georgia, serif' }
const glass = 'rounded-3xl border border-white/15 bg-white/[0.07] backdrop-blur-xl'

const NODES = [
  { id: 'vd', ring: 0, a: -50, label: 'Vitamin D', kind: 'Biomarker', text: 'Vitamin D is 18 ng/mL, below the 30–100 your report printed. It has gone 34, 28, 23, 18 over four reports. A good one to ask your doctor about.', flag: true },
  { id: 'hb', ring: 0, a: 80, label: 'Haemoglobin', kind: 'Biomarker', text: 'Haemoglobin is 12.6 g/dL, inside the printed range of 12.0–15.5, and steady across four reports.' },
  { id: 'tsh', ring: 0, a: 200, label: 'TSH', kind: 'Biomarker', text: 'TSH is 2.1, inside the range of 0.4–4.0. It moves a little between reports but stays inside.' },
  { id: 'r14', ring: 1, a: 20, label: 'Report · 14 Nov', kind: 'Report', text: 'Your newest report. Four results were read, and each is shown with the range that lab printed.' },
  { id: 'r15', ring: 1, a: 150, label: 'Report · 15 Sep', kind: 'Report', text: 'Vitamin D was 23 on this date. Older reports sit here so a value is never read alone.' },
  { id: 'fe', ring: 1, a: 262, label: 'Ferritin', kind: 'Biomarker', text: 'Ferritin is 22 ng/mL, inside 15–150 but falling: 31, 28, 25, 22. It is not flagged, but the direction is worth a question.' },
  { id: 'q', ring: 2, a: 70, label: 'Questions', kind: 'For the visit', text: QUESTIONS.join(' · ') },
  { id: 'tr', ring: 2, a: 250, label: 'Trend', kind: 'History', text: 'Four dates on one line, so you and your doctor see the direction, not a single number.' },
] as const
const R = [130, 205, 275]

function Orbit() {
  const [active, setActive] = useState<string>('vd')
  const node = NODES.find((n) => n.id === active)!
  return (
    <div className="grid items-center gap-6 lg:grid-cols-[1.25fr_0.75fr]">
      <div className="relative mx-auto aspect-square w-full max-w-[640px]">
        <svg viewBox="-320 -320 640 640" className="h-full w-full" role="group" aria-label="Orbit diagram. Choose a node to read about it.">
          <defs>
            <radialGradient id="obs-core"><stop offset="0" stopColor={CORAL} stopOpacity=".9" /><stop offset="1" stopColor={CORAL} stopOpacity="0" /></radialGradient>
          </defs>
          <circle r="90" fill="url(#obs-core)" opacity=".55" />
          {R.map((r, i) => <circle key={r} r={r} fill="none" stroke={LAV} strokeOpacity=".35" strokeDasharray="2 9" strokeLinecap="round" className="obs-ring" style={{ animationDuration: `${60 + i * 25}s`, animationDirection: i % 2 ? 'reverse' : 'normal' }} />)}
          {/* spokes from the centre to the active node */}
          {(() => { const r = R[node.ring], a = (node.a * Math.PI) / 180; return <line x1="0" y1="0" x2={r * Math.cos(a)} y2={r * Math.sin(a)} stroke={CORAL} strokeOpacity=".7" strokeWidth="1.2" /> })()}
          <g>
            <circle r="42" fill={PLUM} stroke={INK} strokeOpacity=".7" />
            <text textAnchor="middle" y="-2" fill={INK} fontSize="22" style={serif}>You</text>
            <text textAnchor="middle" y="16" fill={LAV} fontSize="9" letterSpacing="2">YOUR REPORTS</text>
          </g>
          {NODES.map((n) => {
            const a = (n.a * Math.PI) / 180, x = R[n.ring] * Math.cos(a), y = R[n.ring] * Math.sin(a), on = n.id === active
            return (
              <g key={n.id} transform={`translate(${x} ${y})`} onClick={() => setActive(n.id)} onMouseEnter={() => setActive(n.id)} onFocus={() => setActive(n.id)} tabIndex={0} role="button" aria-label={`${n.label}: ${n.kind}`} aria-pressed={on} className="cursor-pointer outline-none" onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setActive(n.id))}>
                <circle r={on ? 26 : 19} fill={on ? CORAL : 'rgba(246,239,228,.12)'} stroke={'flag' in n ? CORAL : INK} strokeOpacity={on ? 1 : 0.6} style={{ transition: 'all .3s' }} />
                {on && <circle r="36" fill="none" stroke={CORAL} strokeOpacity=".4" />}
                <text y={on ? 48 : 40} textAnchor="middle" fill={INK} fontSize="12.5" opacity={on ? 1 : 0.8}>{n.label}</text>
              </g>
            )
          })}
        </svg>
      </div>
      <motion.div key={node.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className={`${glass} p-7`} aria-live="polite">
        <p className="text-[11px] tracking-[0.24em] uppercase" style={{ color: LAV }}>{node.kind}</p>
        <h3 className="mt-2 text-4xl" style={serif}>{node.label}</h3>
        <p className="mt-4 text-lg leading-relaxed text-[#eadff5]">{node.text}</p>
        <p className="mt-5 text-xs opacity-60">Explaining, not diagnosing. Choose any point on the orbits.</p>
      </motion.div>
    </div>
  )
}

function Stack() {
  const [tilt, setTilt] = useState({ x: -8, y: 14 })
  const [lang, setLang] = useState<Lang>('en')
  return (
    <div className="grid items-center gap-12 lg:grid-cols-2">
      <div className="[perspective:1400px]" onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); setTilt({ x: -((e.clientY - b.top) / b.height - 0.5) * 24, y: ((e.clientX - b.left) / b.width - 0.5) * 36 }) }} onPointerLeave={() => setTilt({ x: -8, y: 14 })}>
        <div className="relative mx-auto h-[420px] w-full max-w-[460px] [transform-style:preserve-3d] transition-transform duration-300 ease-out" style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}>
          {[['Original report', 0, 'rgba(246,239,228,.95)'], ['Values read', 55, 'rgba(185,166,224,.55)'], ['Plain words', 110, 'rgba(232,131,107,.45)']].map(([name, z, bg], i) => (
            <div key={String(name)} className="absolute inset-0 rounded-2xl border border-white/30 p-6 shadow-2xl" style={{ transform: `translateZ(${z}px) translateY(${i * -14}px)`, background: String(bg), color: i === 0 ? PLUM : INK, backdropFilter: 'blur(6px)' }}>
              <p className="text-[10px] tracking-[0.22em] uppercase opacity-70">{name}</p>
              {i === 0 && <ul className="mt-4 text-sm">{ROWS.map((r) => <li key={r.name} className={`flex justify-between border-b border-black/10 py-2 ${r.flag ? 'font-bold' : ''}`}><span>{r.name}</span><span>{r.value} <span className="opacity-50">({r.range})</span></span></li>)}</ul>}
              {i === 1 && <p className="mt-4 text-5xl" style={serif}>{D.value}<span className="text-lg"> {D.unit}</span></p>}
              {i === 2 && <p className="mt-4 text-sm leading-relaxed">Below the range your lab printed.</p>}
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-xs opacity-60">Move your pointer across the layers.</p>
      </div>
      <div className={`${glass} p-7`}>
        <div role="tablist" aria-label="Language" className="flex gap-2">
          {LANG.map(([id, label]) => <button key={id} role="tab" aria-selected={lang === id} onClick={() => setLang(id)} className={`min-h-10 rounded-full px-4 text-sm ${lang === id ? 'bg-[#f6efe4] text-[#1d1226]' : 'border border-white/25'}`}>{label}</button>)}
        </div>
        <p lang={lang} className="mt-6 text-xl leading-relaxed" style={{ fontFamily: lang === 'en' ? serif.fontFamily : 'system-ui, sans-serif' }}>{EXPLAIN[lang]}</p>
        <Note className="mt-5" />
      </div>
    </div>
  )
}

export default function Observatory() {
  const sections = [['demo', 'Demonstration'], ['how', 'How it works'], ['patients', 'Patients'], ['doctors', 'Doctors'], ['trust', 'Privacy']]
  return (
    <div className="relative min-h-screen overflow-x-clip pb-28" style={{ background: `radial-gradient(1200px 700px at 70% -10%, #3a2250 0%, ${PLUM} 55%, #120a1a 100%)`, color: INK, fontFamily: '"DM Sans Variable", system-ui, sans-serif' }}>
      <style>{`@keyframes obsSpin{to{stroke-dashoffset:-400}} .obs-ring{animation:obsSpin 60s linear infinite} @media (prefers-reduced-motion:reduce){.obs-ring{animation:none}}
        .obs-star{position:absolute;border-radius:50%;background:#f6efe4;opacity:.5}`}</style>
      {Array.from({ length: 40 }, (_, i) => <span key={i} aria-hidden className="obs-star" style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%`, width: 1 + (i % 3), height: 1 + (i % 3), opacity: 0.2 + (i % 5) / 12 }} />)}
      {/* a floating, centred pill navigation */}
      <header className="sticky top-4 z-40 mx-auto flex w-[min(94%,860px)] items-center justify-between gap-3 rounded-full border border-white/15 bg-[#1d1226]/70 px-5 py-2 backdrop-blur-xl">
        <span className="text-2xl" style={serif}>MediQora</span>
        <nav aria-label="Concept sections" className="hidden gap-1 text-sm md:flex">{sections.map(([id, l]) => <button key={id} onClick={() => go(id)} className="min-h-10 rounded-full px-3 hover:bg-white/10">{l}</button>)}</nav>
        <a href={START} className="min-h-10 rounded-full bg-[#e8836b] px-5 py-2 text-sm font-semibold text-[#1d1226]">Try it</a>
      </header>

      <section className="relative mx-auto max-w-7xl px-5 pt-16 pb-10 sm:px-8">
        <p className="text-center text-[11px] tracking-[0.3em] uppercase" style={{ color: LAV }}>An observatory for your own reports</p>
        <h1 className="mx-auto mt-5 max-w-4xl text-center text-[clamp(3rem,8vw,7rem)] leading-[0.95] tracking-[-0.02em]" style={serif}>Your health is <em style={{ color: CORAL }}>more than</em> a number.</h1>
        <p className="mx-auto mt-6 max-w-2xl text-center text-lg text-[#d9cdea]">Reports, biomarkers and earlier results, connected, and each one explained in plain words. Explore a sample below.</p>
        <div className="mt-12"><Orbit /></div>
        <Note className="mt-4 text-center" />
      </section>

      <section id="demo" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8">
        <Reveal><h2 className="max-w-2xl text-5xl leading-none sm:text-6xl" style={serif}>From a printed page to <em style={{ color: LAV }}>words you can use.</em></h2></Reveal>
        <div className="mt-12"><Stack /></div>
      </section>

      <section id="how" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8">
        <h2 className="text-5xl sm:text-6xl" style={serif}>Four steps, in orbit.</h2>
        <ol className="mt-12 grid gap-5 md:grid-cols-4">
          {STEPS.map(([t, d], i) => <Reveal key={t} delay={i * 90}><li className={`${glass} h-full p-6`} style={{ marginTop: i % 2 ? 36 : 0 }}><span className="text-sm" style={{ color: CORAL }}>0{i + 1}</span><h3 className="mt-3 text-3xl" style={serif}>{t}</h3><p className="mt-3 text-[#d9cdea]">{d}</p></li></Reveal>)}
        </ol>
      </section>

      <section id="patients" className="mx-auto grid max-w-7xl scroll-mt-24 gap-10 px-5 py-20 sm:px-8 lg:grid-cols-2">
        <div><p className="text-[11px] tracking-[0.3em] uppercase" style={{ color: LAV }}>For patients</p><h2 className="mt-3 text-5xl sm:text-6xl" style={serif}>Know what the page <em>is saying.</em></h2></div>
        <ul className="space-y-3">{PATIENT.map((p) => <li key={p} className={`${glass} px-6 py-4 text-lg`}>{p}</li>)}</ul>
      </section>

      <section id="doctors" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8">
        <div className={`${glass} grid gap-10 p-8 sm:p-12 lg:grid-cols-[1fr_1fr]`}>
          <div><p className="text-[11px] tracking-[0.3em] uppercase" style={{ color: LAV }}>For doctors</p><h2 className="mt-3 text-5xl" style={serif}>A patient who arrives <em style={{ color: CORAL }}>with the page.</em></h2><p className="mt-5 text-[#d9cdea]">Your judgement stays where it is. MediQora does not diagnose or advise treatment. There is no clinician account yet.</p></div>
          <div>
            <ul>{DOCTOR.map(([k, v]) => <li key={k} className="grid grid-cols-[8rem_1fr] gap-3 border-t border-white/15 py-4"><span className="text-2xl" style={serif}>{k}</span><span className="text-[#d9cdea]">{v}</span></li>)}</ul>
            <svg viewBox="0 0 300 90" className="mt-4 w-full" role="img" aria-label={`Vitamin D over four dates: ${HISTORY.map((h) => h.value).join(', ')}`}>
              <rect x="0" y="30" width="300" height="30" fill={LAV} opacity=".18" />
              <polyline fill="none" stroke={CORAL} strokeWidth="2.5" points={HISTORY.map((h, i) => `${20 + i * 87},${80 - h.value * 1.9}`).join(' ')} />
              {HISTORY.map((h, i) => <circle key={h.month} cx={20 + i * 87} cy={80 - h.value * 1.9} r="5" fill={CORAL} />)}
            </svg>
          </div>
        </div>
      </section>

      <section id="trust" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8">
        <h2 className="max-w-3xl text-5xl sm:text-6xl" style={serif}>Kept private, <em style={{ color: LAV }}>and honest about limits.</em></h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">{TRUST.map(([t, d]) => <div key={t} className={`${glass} p-6`}><h3 className="text-2xl" style={serif}>{t}</h3><p className="mt-2 text-[#d9cdea]">{d}</p></div>)}</div>
        <p className="mt-6 max-w-2xl text-sm opacity-75">{LIMITS}</p>
      </section>

      <section className="mx-auto max-w-4xl px-5 py-24 text-center sm:px-8">
        <h2 className="text-5xl sm:text-7xl" style={serif}>Look at your <em style={{ color: CORAL }}>own</em> sky.</h2>
        <a href={START} className="mt-8 inline-flex min-h-12 items-center rounded-full bg-[#e8836b] px-8 font-semibold text-[#1d1226]">Get started</a>
      </section>
      <footer className="mx-auto max-w-7xl border-t border-white/15 px-5 py-8 text-sm opacity-80 sm:px-8"><p>MediQora · Medical information, made human. {SAMPLE_TEXT}</p></footer>
      <LabBar current="observatory" />
    </div>
  )
}
const SAMPLE_TEXT = 'All data on this page is illustrative and not medical advice.'
