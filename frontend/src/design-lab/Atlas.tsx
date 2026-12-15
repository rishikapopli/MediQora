/* Concept 04: your health as a survey map. Contours, landmarks and a route through time. */
import { motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { Guide } from '../components/character/Guide'
import { D, DOCTOR, go, HISTORY, LabBar, LIMITS, Note, OTHERS, PATIENT, QUESTIONS, Reveal, ROWS, SAMPLE, START, STEPS, TRUST } from './shared'

const SAGE = '#9aa88a', PARCH = '#ece6d0', LAV = '#a99bc4', BURNT = '#c3611f', INK = '#2f3a2c'
const serif = { fontFamily: '"Instrument Serif", Georgia, serif' }
const mono = { fontFamily: 'ui-monospace, "SF Mono", Menlo, monospace' }
const caps = { fontFamily: '"Gill Sans", "Futura", "DM Sans Variable", sans-serif', letterSpacing: '0.18em', textTransform: 'uppercase' as const }

const AREAS = [
  { id: 'understand', name: 'Understand your reports', place: 'Reading Bay', x: 210, y: 190, coord: '19.07°N 72.87°E' },
  { id: 'compare', name: 'Compare historical results', place: 'Four-Date Ridge', x: 640, y: 170, coord: '19.12°N 72.91°E' },
  { id: 'explore', name: 'Explore biomarkers', place: 'Marker Basin', x: 300, y: 430, coord: '19.02°N 72.84°E' },
  { id: 'prepare', name: 'Prepare doctor questions', place: 'Visit Point', x: 690, y: 440, coord: '19.00°N 72.93°E' },
] as const
type AreaId = (typeof AREAS)[number]['id']

/** Closed wobbly loop around a centre, repeatable so the map never changes between renders. */
function blob(cx: number, cy: number, r: number, seed: number) {
  const pts = Array.from({ length: 36 }, (_, i) => {
    const a = (i / 36) * Math.PI * 2
    const w = 1 + 0.16 * Math.sin(a * 3 + seed) + 0.1 * Math.sin(a * 5 + seed * 2.1) + 0.05 * Math.cos(a * 8 + seed)
    return [cx + Math.cos(a) * r * w * 1.25, cy + Math.sin(a) * r * w * 0.9]
  })
  return pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('') + 'Z'
}

const ROUTE = [[560, 110], [520, 185], [470, 250], [430, 330]] as const // four dates, newest last

function Map({ area, setArea }: { area: AreaId; setArea: (a: AreaId) => void }) {
  const contours = useMemo(() => AREAS.flatMap((a, k) => [34, 62, 92, 126, 162].map((r, j) => ({ d: blob(a.x, a.y, r, k * 1.7 + j * 0.35), key: `${a.id}${j}`, major: j === 2 }))), [])
  return (
    <svg viewBox="0 0 900 620" className="h-auto w-full" role="group" aria-label="Health atlas. Choose a landmark.">
      <rect width="900" height="620" fill={PARCH} />
      {Array.from({ length: 9 }, (_, i) => <line key={`v${i}`} x1={(i + 1) * 90} y1="0" x2={(i + 1) * 90} y2="620" stroke={INK} strokeOpacity=".07" />)}
      {Array.from({ length: 6 }, (_, i) => <line key={`h${i}`} x1="0" y1={(i + 1) * 88} x2="900" y2={(i + 1) * 88} stroke={INK} strokeOpacity=".07" />)}
      {contours.map((c) => <path key={c.key} d={c.d} fill="none" stroke={c.major ? BURNT : INK} strokeOpacity={c.major ? 0.55 : 0.28} strokeWidth={c.major ? 1.4 : 0.8} />)}
      <path d={blob(450, 310, 90, 5)} fill={SAGE} fillOpacity=".25" stroke={SAGE} />
      {/* organic pathways between landmarks */}
      {[[0, 1], [0, 2], [1, 3], [2, 3]].map(([a, b]) => { const p = AREAS[a], q = AREAS[b]; return <path key={`${a}${b}`} d={`M${p.x} ${p.y} Q${(p.x + q.x) / 2 + (a + b) * 12 - 30} ${(p.y + q.y) / 2 + 40} ${q.x} ${q.y}`} fill="none" stroke={LAV} strokeWidth="2" strokeDasharray="5 6" /> })}
      {/* the route: Vitamin D on four dates */}
      <motion.path key={area} d={`M${ROUTE.map(([x, y]) => `${x} ${y}`).join(' L')}`} fill="none" stroke={BURNT} strokeWidth={area === 'compare' ? 4 : 2} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4 }} />
      {ROUTE.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={i === 3 ? 8 : 5} fill={i === 3 ? BURNT : PARCH} stroke={BURNT} strokeWidth="2" /><text x={x + 12} y={y - 8} fontSize="12" fill={INK} style={mono}>{HISTORY[i].month} · {HISTORY[i].value}</text></g>)}
      {AREAS.map((a) => {
        const on = a.id === area
        return (
          <g key={a.id} transform={`translate(${a.x} ${a.y})`} role="button" tabIndex={0} aria-pressed={on} aria-label={a.name} className="cursor-pointer outline-none" onClick={() => setArea(a.id)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setArea(a.id))}>
            <circle r="30" fill="transparent" />
            <path d="M0 -26C-14 -26 -20 -14 -20 -6c0 14 20 30 20 30s20-16 20-30c0-8-6-20-20-20z" fill={on ? BURNT : INK} stroke={PARCH} strokeWidth="2" style={{ transition: 'fill .3s' }} />
            <circle cy="-8" r="6" fill={PARCH} />
            <text y="46" textAnchor="middle" fontSize="19" fill={INK} style={{ ...serif, fontStyle: 'italic' }}>{a.place}</text>
            <text y="62" textAnchor="middle" fontSize="9" fill={INK} opacity=".65" style={mono}>{a.coord}</text>
          </g>
        )
      })}
      <g transform="translate(830 80)" aria-hidden><circle r="34" fill="none" stroke={INK} /><path d="M0 -42L8 0 0 42-8 0z" fill={INK} /><path d="M-42 0L0 8 42 0 0-8z" fill="none" stroke={INK} /><text y="-48" textAnchor="middle" fontSize="12" fill={INK} style={mono}>N</text></g>
      <text x="24" y="598" fontSize="11" fill={INK} opacity=".7" style={mono}>Not to scale · a map of one invented person’s results · contours are decoration</text>
    </svg>
  )
}

function Panel({ area }: { area: AreaId }) {
  const [marker, setMarker] = useState('Vitamin D')
  const a = AREAS.find((x) => x.id === area)!
  const MARKERS = [{ name: 'Vitamin D', text: `${D.value} ${D.unit}, below the printed range of ${D.low}–${D.high}. Down from 34 over four reports.` }, ...OTHERS.map((o) => ({ name: o.name, text: `${o.values[3]} ${o.unit}. ${o.note}.` }))]
  return (
    <motion.div key={area} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="border-2 border-[#2f3a2c] bg-[#f7f2e0] p-6 shadow-[6px_6px_0_#2f3a2c]" aria-live="polite">
      <p className="text-[10px]" style={{ ...caps, color: BURNT }}>{a.place} · <span style={mono}>{a.coord}</span></p>
      <h3 className="mt-2 text-3xl" style={serif}>{a.name}</h3>
      {area === 'understand' && <><p className="mt-3">Each result sits beside the range your lab printed.</p><ul className="mt-3 text-sm" style={mono}>{ROWS.map((r) => <li key={r.name} className={`flex justify-between border-b border-dotted border-[#2f3a2c]/40 py-1 ${r.flag ? 'font-bold text-[#c3611f]' : ''}`}><span>{r.name}</span><span>{r.value} ({r.range}){r.flag ? ' ▼' : ''}</span></li>)}</ul></>}
      {area === 'compare' && <><p className="mt-3">Follow the route on the map: {HISTORY.map((h) => `${h.date} ${h.value}`).join(' → ')}. The number has fallen at every stop.</p><p className="mt-2 text-sm opacity-75">Put four reports on one line and the direction is clear.</p></>}
      {area === 'explore' && <><div className="mt-3 flex flex-wrap gap-2">{MARKERS.map((m) => <button key={m.name} onClick={() => setMarker(m.name)} aria-pressed={marker === m.name} className={`min-h-10 border px-3 text-sm ${marker === m.name ? 'bg-[#2f3a2c] text-[#f7f2e0]' : 'border-[#2f3a2c]'}`}>{m.name}</button>)}</div><p className="mt-3" aria-live="polite">{MARKERS.find((m) => m.name === marker)!.text}</p></>}
      {area === 'prepare' && <><p className="mt-3">Questions you chose, ready for the visit:</p><ul className="mt-2 list-inside list-decimal space-y-1">{QUESTIONS.map((q) => <li key={q}>{q}</li>)}</ul></>}
    </motion.div>
  )
}

export default function Atlas() {
  const [area, setArea] = useState<AreaId>('understand')
  const sheets = [['sheet-1', 'Sheet 1 · Map'], ['sheet-2', 'Sheet 2 · Route'], ['sheet-3', 'Sheet 3 · Patients'], ['sheet-4', 'Sheet 4 · Doctors'], ['sheet-5', 'Sheet 5 · Boundaries']]
  return (
    <div className="min-h-screen overflow-x-clip pb-28" style={{ background: PARCH, color: INK, fontFamily: '"DM Sans Variable", system-ui, sans-serif' }}>
      {/* the navigation is a map legend: a strip with sheet references */}
      <header className="sticky top-0 z-40 border-b-2 border-[#2f3a2c] bg-[#ece6d0]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-1 px-5 py-2">
          <span className="text-3xl" style={serif}>MediQora <span className="text-sm italic" style={{ color: BURNT }}>Atlas</span></span>
          <nav aria-label="Concept sections" className="hidden flex-1 gap-4 text-[10px] lg:flex" style={caps}>{sheets.map(([id, l]) => <button key={id} onClick={() => go(id)} className="min-h-10 hover:text-[#c3611f]">{l}</button>)}</nav>
          <a href={START} className="ml-auto min-h-10 border-2 border-[#2f3a2c] bg-[#2f3a2c] px-4 py-2 text-[10px] text-[#ece6d0]" style={caps}>Begin survey</a>
        </div>
      </header>

      <section id="sheet-1" className="mx-auto max-w-7xl scroll-mt-20 px-5 pt-14 pb-16">
        <p className="text-[11px]" style={{ ...caps, color: BURNT }}>Sheet 1 · A survey of one person’s health</p>
        <h1 className="mt-4 max-w-4xl text-[clamp(3rem,7.5vw,6.8rem)] leading-[0.95] tracking-[-0.02em]" style={serif}>Navigate your health, <em style={{ color: BURNT }}>one insight at a time.</em></h1>
        <div className="mt-10 grid gap-6 lg:grid-cols-[1.7fr_1fr]">
          <div className="border-2 border-[#2f3a2c] bg-[#ece6d0]"><Map area={area} setArea={setArea} /></div>
          <div>
            <div role="tablist" aria-label="Areas" className="mb-4 grid grid-cols-2 gap-2">{AREAS.map((a) => <button key={a.id} role="tab" aria-selected={a.id === area} onClick={() => setArea(a.id)} className={`min-h-12 border-2 border-[#2f3a2c] px-2 text-left text-xs ${a.id === area ? 'bg-[#2f3a2c] text-[#ece6d0]' : ''}`} style={caps}>{a.name}</button>)}</div>
            <Panel area={area} />
          </div>
        </div>
        <Note className="mt-4" />
      </section>

      <section id="sheet-2" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-20">
        <p className="text-[11px]" style={{ ...caps, color: BURNT }}>Sheet 2 · The route</p>
        <h2 className="mt-3 text-5xl sm:text-6xl" style={serif}>How a report becomes a map.</h2>
        <ol className="relative mt-14 grid gap-8 md:grid-cols-4">
          <span aria-hidden className="absolute top-5 right-6 left-6 hidden border-t-2 border-dashed border-[#c3611f] md:block" />
          {STEPS.map(([t, d], i) => <Reveal key={t} delay={i * 100}><li className="relative"><span className="relative z-10 grid h-10 w-10 place-items-center rounded-full border-2 border-[#c3611f] bg-[#ece6d0] text-sm font-bold" style={mono}>{i + 1}</span><h3 className="mt-4 text-3xl italic" style={serif}>{t}</h3><p className="mt-2 text-sm leading-relaxed">{d}</p></li></Reveal>)}
        </ol>
      </section>

      <section id="sheet-3" className="scroll-mt-20 bg-[#9aa88a]/35 py-20"><div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-2">
        <div><p className="text-[11px]" style={{ ...caps, color: BURNT }}>Sheet 3 · Field notes for patients</p><h2 className="mt-3 text-5xl sm:text-6xl" style={serif}>Know where you <em>stand.</em></h2></div>
        <ul className="space-y-3">{PATIENT.map((p, i) => <li key={p} className="flex gap-4 border-2 border-[#2f3a2c] bg-[#f7f2e0] p-4"><span className="text-sm" style={{ ...mono, color: BURNT }}>§{i + 1}</span>{p}</li>)}</ul>
      </div></section>

      <section id="sheet-4" className="mx-auto grid max-w-7xl scroll-mt-20 items-end gap-8 px-5 py-20 lg:grid-cols-[1.2fr_0.8fr]">
        <div><p className="text-[11px]" style={{ ...caps, color: BURNT }}>Sheet 4 · Survey summary for doctors</p><h2 className="mt-3 text-5xl sm:text-6xl" style={serif}>A patient who arrives <em>with the map.</em></h2>
          <dl className="mt-8 border-2 border-[#2f3a2c] bg-[#f7f2e0]">{DOCTOR.map(([k, v]) => <div key={k} className="grid grid-cols-[8rem_1fr] gap-3 border-b border-[#2f3a2c]/30 p-4 last:border-0"><dt className="text-lg italic" style={serif}>{k}</dt><dd className="text-sm">{v}</dd></div>)}</dl>
          <p className="mt-3 text-sm opacity-75">Your judgement stays where it is. There is no clinician account yet.</p></div>
        <Guide pose="show" viewBox="20 20 380 400" className="mx-auto w-2/3 lg:w-full" aria-hidden />
      </section>

      <section id="sheet-5" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-20">
        <p className="text-[11px]" style={{ ...caps, color: BURNT }}>Sheet 5 · Boundaries</p>
        <h2 className="mt-3 max-w-3xl text-5xl sm:text-6xl" style={serif}>Private land, <em>marked clearly.</em></h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">{TRUST.map(([t, d]) => <div key={t} className="border-2 border-dashed border-[#2f3a2c] p-6"><h3 className="text-3xl italic" style={serif}>{t}</h3><p className="mt-2">{d}</p></div>)}</div>
        <p className="mt-6 max-w-2xl text-sm opacity-80">{LIMITS}</p>
      </section>

      <section className="px-5 py-24 text-center"><h2 className="text-6xl sm:text-8xl" style={serif}>Start the <em style={{ color: BURNT }}>journey.</em></h2><a href={START} className="mt-8 inline-flex min-h-12 items-center border-2 border-[#2f3a2c] bg-[#c3611f] px-8 text-xs text-white" style={caps}>Get started</a></section>
      <footer className="mx-auto max-w-7xl border-t-2 border-[#2f3a2c] px-5 py-6 text-xs" style={mono}><p>MediQora · Medical information, made human. {SAMPLE}</p></footer>
      <LabBar current="atlas" />
    </div>
  )
}
