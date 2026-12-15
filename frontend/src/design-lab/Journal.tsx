/* Concept 02: a medical journal on a desk. Paper, ink and a highlighter, set like a magazine. */
import { AnimatePresence, motion } from 'framer-motion'
import { BarChart3, FileText, HelpCircle, Sparkles } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Guide } from '../components/character/Guide'
import { DOCTOR, EXPLAIN, go, HISTORY, LANG, LabBar, LIMITS, Note, OTHERS, PATIENT, QUESTIONS, Reveal, ROWS, SAMPLE, START, STEPS, TRUST, yFor, type Lang } from './shared'

const PLUM = '#2a1b33', BLUSH = '#f0d3d0', LAV = '#b9a8cf', HI = '#f6d56b'
const serif = { fontFamily: '"Instrument Serif", Georgia, serif' }
const body = { fontFamily: '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif' }
const hand = { fontFamily: '"Bradley Hand", "Segoe Print", "Noteworthy", "Comic Sans MS", cursive' }
const page = 'relative bg-[#fbf5e8] p-6 sm:p-9 shadow-[0_1px_0_#e4d6bd,0_18px_30px_-18px_rgba(42,27,51,.45)]'

function Sprig({ className = '', flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg viewBox="0 0 120 220" className={className} style={flip ? { transform: 'scaleX(-1)' } : undefined} aria-hidden fill="none" stroke="#6b5a4a" strokeWidth="1.3" strokeLinecap="round">
      <path d="M60 215C58 150 66 90 52 20" />
      {[40, 70, 100, 130, 160].map((y, i) => (
        <g key={y}>
          <path d={`M${58 - i * 0.5} ${y + 30}C${22} ${y + 20} ${14} ${y} ${24} ${y - 14}C${48} ${y - 6} ${54} ${y + 12} ${58 - i * 0.5} ${y + 30}z`} fill="#d9d3b4" fillOpacity=".55" />
          <path d={`M${62 - i * 0.5} ${y + 12}C${96} ${y + 4} ${104} ${y - 16} ${96} ${y - 30}C${74} ${y - 24} ${66} ${y - 6} ${62 - i * 0.5} ${y + 12}z`} fill="#c8b6d6" fillOpacity=".5" />
        </g>
      ))}
      <circle cx="52" cy="16" r="6" fill="#e9b3a6" fillOpacity=".8" />
    </svg>
  )
}

const Hl = ({ children }: { children: ReactNode }) => <mark className="rounded-sm px-1" style={{ background: `linear-gradient(transparent 20%, ${HI} 20%, ${HI} 90%, transparent 90%)`, color: 'inherit' }}>{children}</mark>

const TABS = ['Reports', 'Insights', 'Trends', 'Questions'] as const
type Tab = (typeof TABS)[number]

function Left({ tab }: { tab: Tab }) {
  if (tab === 'Trends') return (
    <div>
      <p className="eyebrow">Vitamin D, ng/mL</p>
      <svg viewBox="0 0 300 170" className="mt-2 w-full" role="img" aria-label={`Vitamin D: ${HISTORY.map((h) => `${h.date} ${h.value}`).join(', ')}. Printed range 30 to 100.`}>
        <rect x="10" y={yFor(100, 170, 14)} width="280" height={yFor(30, 170, 14) - yFor(100, 170, 14)} fill={LAV} opacity=".3" />
        <text x="14" y={yFor(100, 170, 14) + 14} fontSize="10" fill={PLUM} style={hand}>range 30–100</text>
        <polyline fill="none" stroke={PLUM} strokeWidth="2" points={HISTORY.map((h, i) => `${30 + i * 80},${yFor(h.value, 170, 14)}`).join(' ')} />
        {HISTORY.map((h, i) => <g key={h.month}><circle cx={30 + i * 80} cy={yFor(h.value, 170, 14)} r="5" fill={i === 3 ? '#c4573f' : PLUM} /><text x={30 + i * 80} y={yFor(h.value, 170, 14) - 10} textAnchor="middle" fontSize="12" fontWeight="700">{h.value}</text><text x={30 + i * 80} y="166" textAnchor="middle" fontSize="10">{h.month}</text></g>)}
      </svg>
    </div>
  )
  if (tab === 'Questions') return <div><p className="eyebrow">Before the visit</p><ul className="mt-3 space-y-4 text-2xl leading-snug" style={hand}>{QUESTIONS.map((q) => <li key={q} className="flex gap-3"><span aria-hidden>☐</span>{q}</li>)}</ul></div>
  return (
    <div>
      <header className="flex items-baseline justify-between border-b-2 border-[#2a1b33] pb-2"><h3 className="text-2xl" style={serif}>Blood report</h3><span className="text-xs">14 November · sample</span></header>
      <ul className="mt-3 text-[15px]">
        {ROWS.map((r) => <li key={r.name} className="grid grid-cols-[1fr_3.5rem_6rem] border-b border-dashed border-[#cdbb9d] py-2"><span>{r.name}</span><span className="text-right tabular-nums">{r.flag ? <Hl><b>{r.value}</b></Hl> : r.value}</span><span className="text-right opacity-60">{r.range}</span></li>)}
      </ul>
      {tab === 'Insights' && <p className="mt-4 text-sm opacity-70">The highlighted line is the one outside the range your lab printed.</p>}
    </div>
  )
}

function Right({ tab, lang, setLang }: { tab: Tab; lang: Lang; setLang: (l: Lang) => void }) {
  if (tab === 'Trends') return <div><p className="eyebrow">In plain words</p><p className="mt-3 text-xl leading-relaxed">Four reports in a row, and the number has dropped each time: <Hl>34, 28, 23, 18</Hl>. The two other results you track, haemoglobin and TSH, stayed steady. Ferritin has slipped as well, though it is still inside its range.</p><ul className="mt-4 space-y-1 text-sm">{OTHERS.map((o) => <li key={o.name}><b>{o.name}</b>: {o.note}</li>)}</ul></div>
  if (tab === 'Questions') return <div><p className="eyebrow">Page for the doctor</p><p className="mt-3 text-xl leading-relaxed">Choose your questions now, while you are calm. Your doctor can read them, with the trend and each value’s printed range, in a minute.</p><p className="mt-5 text-3xl" style={hand}>“Write them down. Ask them all.”</p></div>
  return (
    <div>
      <div role="tablist" aria-label="Language" className="flex gap-2">{LANG.map(([id, l]) => <button key={id} role="tab" aria-selected={lang === id} onClick={() => setLang(id)} className={`min-h-10 rounded-full border px-4 text-sm ${lang === id ? 'border-[#2a1b33] bg-[#2a1b33] text-[#fbf5e8]' : 'border-[#cdbb9d]'}`}>{l}</button>)}</div>
      <p className="eyebrow mt-5">{tab === 'Reports' ? 'Reading of the page' : 'What this means'}</p>
      <p lang={lang} className="mt-2 text-xl leading-relaxed">{EXPLAIN[lang]}</p>
    </div>
  )
}

const TAB_ICON = { Reports: FileText, Insights: Sparkles, Trends: BarChart3, Questions: HelpCircle } as const
const TAB_COLOR = { Reports: '#c8b6e6', Insights: '#efe0a8', Trends: '#cfd9b8', Questions: '#efc3bd' } as const

function Book() {
  const [tab, setTab] = useState<Tab>('Reports')
  const [lang, setLang] = useState<Lang>('en')
  return (
    <div className="relative mx-auto w-full max-w-3xl pr-10 sm:pr-12">
      {/* ring-bound notebook with coloured side tabs */}
      <div role="tablist" aria-label="Journal sections" aria-orientation="vertical" className="absolute top-8 right-0 z-20 flex flex-col gap-2">
        {TABS.map((t) => { const Icon = TAB_ICON[t]; return <button key={t} role="tab" aria-selected={tab === t} aria-label={t} title={t} onClick={() => setTab(t)} className="grid h-14 w-12 place-items-center rounded-r-2xl shadow-md transition-all sm:h-16 sm:w-14" style={{ background: TAB_COLOR[t], transform: tab === t ? 'translateX(6px)' : 'none', outline: tab === t ? '2px solid #2a1b33' : 'none' }}><Icon size={20} aria-hidden /></button> })}
      </div>
      <div className="relative grid rounded-2xl bg-[#7a6270] p-2 shadow-[0_40px_60px_-30px_rgba(42,27,51,.7)] md:grid-cols-2 md:p-3">
        <div className={`${page} md:pb-12 md:rounded-l-lg`} style={body}><AnimatePresence mode="wait"><motion.div key={tab} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}><Left tab={tab} /></motion.div></AnimatePresence></div>
        <div className={`${page} md:rounded-r-lg`} style={{ ...body, backgroundImage: 'linear-gradient(90deg,rgba(0,0,0,.07),transparent 8%)' }}><AnimatePresence mode="wait"><motion.div key={tab} initial={{ opacity: 0, rotateY: 40, transformPerspective: 1200, originX: 0 }} animate={{ opacity: 1, rotateY: 0 }} exit={{ opacity: 0, rotateY: -40 }} transition={{ duration: 0.35 }}><Right tab={tab} lang={lang} setLang={setLang} /></motion.div></AnimatePresence></div>
        {/* gold rings down the spine */}
        <div aria-hidden className="pointer-events-none absolute top-8 bottom-8 left-1/2 hidden -translate-x-1/2 flex-col justify-around md:flex">{[0, 1, 2].map((i) => <span key={i} className="block h-6 w-12 -translate-x-0 rounded-full border-[5px] border-[#c9a45c]" style={{ boxShadow: '0 2px 3px rgba(0,0,0,.3)' }} />)}</div>
      </div>
      {/* floating chart card */}
      <div className="absolute -bottom-12 left-2 z-10 hidden w-60 rotate-[-2deg] rounded-2xl bg-white/90 p-3 shadow-xl backdrop-blur sm:block" style={body}>
        <p className="text-[11px] font-semibold">Vitamin D (ng/mL)</p>
        <svg viewBox="0 0 200 70" className="mt-1 w-full" role="img" aria-label={`Vitamin D fell from ${HISTORY[0].value} to ${HISTORY[3].value}`}><rect x="0" y={yFor(100, 70, 8)} width="200" height={yFor(30, 70, 8) - yFor(100, 70, 8)} fill={LAV} opacity=".3" /><polyline fill="none" stroke={PLUM} strokeWidth="1.8" points={HISTORY.map((h, i) => `${14 + i * 57},${yFor(h.value, 70, 8)}`).join(' ')} />{HISTORY.map((h, i) => <circle key={h.month} cx={14 + i * 57} cy={yFor(h.value, 70, 8)} r="3.5" fill={i === 3 ? '#c4573f' : PLUM} />)}</svg>
        <p className="flex justify-between text-[10px] opacity-70">{HISTORY.map((h) => <span key={h.month}>{h.month}</span>)}</p>
      </div>
      <Note className="mt-16 text-right sm:mt-6" />
    </div>
  )
}

/** A small glass beaker holding a lavender sprig. */
function Beaker({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 150 300" className={className} aria-hidden fill="none">
      {[[70, 20, -6], [84, 40, 8], [58, 60, -10], [90, 82, 12], [64, 104, -4]].map(([x, y, r], i) => <g key={i} transform={`rotate(${r} 75 190)`}><path d={`M75 200V${y}`} stroke="#6b7a55" strokeWidth="2" />{Array.from({ length: 7 }, (_, k) => <ellipse key={k} cx={x + (k % 2 ? 4 : -4)} cy={y + k * 9} rx="5" ry="8" fill={k % 2 ? '#b49ddc' : '#9f84cf'} />)}</g>)}
      <path d="M25 170h100l-6 110q-1 10-12 10H43q-11 0-12-10z" fill="#e7ecf5" fillOpacity=".55" stroke="#b7bfd0" strokeWidth="2" />
      <path d="M30 215h90l-3 62q-1 8-10 8H43q-9 0-10-8z" fill="#cdbfe6" fillOpacity=".55" />
      <path d="M22 168h106" stroke="#b7bfd0" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

function Path() {
  const steps = [['Upload', 'Add a photo or PDF of a printed lab report.'], ['Understand', 'A plain, line-by-line reading against your lab’s own range.'], ['Track', 'See changes and patterns over your dates.'], ['Ask', 'Go to your visit with your own questions ready.']]
  return (
    <div className="relative mt-16 rounded-[2.5rem] px-5 py-10 sm:px-10" style={{ background: 'linear-gradient(180deg,#e3d8f3,#d6c8ec)' }}>
      <div className="grid items-center gap-8 lg:grid-cols-[0.7fr_2fr]">
        <p className="text-4xl leading-tight sm:text-5xl" style={serif}>A clearer path from report to care.</p>
        <ol className="grid gap-3 sm:grid-cols-4">
          {steps.map(([t, d], i) => (
            <li key={t} className="relative rounded-t-[999px] rounded-b-3xl bg-white/65 px-4 pt-10 pb-6 text-center shadow-lg backdrop-blur" style={{ background: ['#f6e4df', '#e9defa', '#e2ead0', '#f5ecc4'][i] }}>
              <span className="mx-auto grid h-9 w-9 place-items-center rounded-full bg-white/70 text-sm font-bold">{i + 1}</span>
              <h3 className="mt-3 text-2xl" style={serif}>{t}</h3><p className="mt-1 text-sm">{d}</p>
              {i < 3 && <span aria-hidden className="absolute top-1/2 -right-3 z-10 hidden text-xl sm:block">→</span>}
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

export default function Journal() {
  const toc = [['book', 'The book'], ['how', 'How it works'], ['patients', 'Patients'], ['doctors', 'Doctors'], ['privacy', 'Privacy']]
  return (
    <div className="relative min-h-screen overflow-x-clip pb-28" style={{ ...body, background: `radial-gradient(1000px 600px at 15% 0%, #fff4e8, #f6e4d8 55%, #e8def4)`, color: PLUM }}>
      <style>{`.eyebrow{font-size:.72rem;letter-spacing:.2em;text-transform:uppercase;font-weight:700;opacity:.65}`}</style>
      {/* bookmark ribbons down the left edge */}
      <nav aria-label="Concept sections" className="fixed top-24 left-0 z-40 hidden flex-col gap-2 min-[1700px]:flex">
        {toc.map(([id, l], i) => <button key={id} onClick={() => go(id)} className="min-h-10 rounded-r-md px-4 text-left text-sm font-semibold shadow-md transition-all hover:pl-7" style={{ background: [BLUSH, LAV, '#e7d2a8', '#cfd6bc', '#e9b3a6'][i] }}>{l}</button>)}
      </nav>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <span className="text-3xl" style={serif}>MediQora</span>
        <div className="flex items-center gap-4 text-sm"><nav aria-label="Sections" className="hidden items-center gap-5 min-[1700px]:hidden lg:flex">{toc.slice(1).map(([id, l]) => <button key={id} onClick={() => go(id)} className="min-h-10 font-semibold hover:underline">{l}</button>)}</nav><a href={START} className="min-h-10 rounded-full bg-[#2a1b33] px-5 py-2 font-semibold text-[#fbf5e8]">Start your journal</a></div>
      </header>

      <section className="relative mx-auto max-w-7xl px-5 pt-6 pb-16">
        <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.4fr]">
          <div className="relative">
            
            <p className="eyebrow">Reports · explained · for you</p>
            <h1 className="mt-4 text-[clamp(3.4rem,7vw,6.4rem)] leading-[0.94] tracking-[-0.02em]" style={serif}>Decode your health <span className="inline-block -rotate-2 bg-[#dccdf2] px-3 italic">story.</span></h1>
            <p className="mt-6 max-w-sm text-lg leading-relaxed">Turn a confusing blood report into plain words, a trend across your dates and the questions to ask at your next visit.</p>
            <div className="mt-7 flex flex-wrap items-center gap-4"><a href={START} className="inline-flex min-h-12 items-center rounded-full bg-[#2a1b33] px-7 font-semibold text-[#fbf5e8]">Get started →</a><button onClick={() => go('book')} className="min-h-12 rounded-full border border-[#2a1b33]/50 px-6 font-semibold">See the journal</button></div>
            <div className="mt-10 hidden items-end gap-4 lg:flex"><div className="relative w-48 shrink-0 rotate-[-4deg] bg-white p-2 pb-8 shadow-xl lg:block"><div className="bg-[#cdbfe6]"><Guide pose="note" viewBox="40 20 340 330" className="block w-full" aria-hidden /></div><p className="absolute inset-x-0 bottom-2 text-center text-sm" style={hand}>your guide</p></div><Beaker className="h-56 opacity-95" /></div>
          </div>
          <div id="book" className="relative scroll-mt-20">
            <div aria-hidden className="absolute -top-8 -left-6 z-20 hidden h-24 w-20 rotate-[-8deg] sm:block border border-[#d9cdb5] bg-[#f6efe0] p-2 shadow-md"><Sprig className="h-full w-full" /></div>
            <Book />
          </div>
        </div>
        <Path />
      </section>

      <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20">
        <h2 className="text-5xl sm:text-6xl" style={serif}>Four chapters</h2>
        <ol className="mt-10 grid gap-6 md:grid-cols-2">
          {STEPS.map(([t, d], i) => <Reveal key={t} delay={i * 80}><li className="relative bg-[#fbf5e8] p-7 shadow-[0_14px_24px_-16px_rgba(42,27,51,.5)]" style={{ transform: `rotate(${i % 2 ? 0.7 : -0.7}deg)` }}><span className="absolute -top-4 left-6 rounded-t-lg px-3 py-1 text-xs font-bold" style={{ background: [BLUSH, LAV, '#e7d2a8', '#cfd6bc'][i] }}>Chapter {i + 1}</span><h3 className="text-4xl" style={serif}>{t}</h3><p className="mt-2 text-lg">{d}</p></li></Reveal>)}
        </ol>
      </section>

      <section id="patients" className="mx-auto grid max-w-6xl scroll-mt-20 items-center gap-10 px-5 py-20 md:grid-cols-[1fr_1.1fr]">
        <div><p className="eyebrow">For patients</p><h2 className="mt-3 text-5xl sm:text-6xl" style={serif}>Notes in the <Hl>margin</Hl> of your own report.</h2></div>
        <div className="relative bg-[#fbf5e8] p-8 shadow-xl"><ul className="space-y-4 text-lg">{PATIENT.map((p, i) => <li key={p} className="flex gap-3"><span style={hand} className="text-2xl text-[#c4573f]">{i + 1}.</span>{p}</li>)}</ul></div>
      </section>

      <section id="doctors" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20">
        <div className="grid items-end gap-6 overflow-hidden bg-[#d9cdea] p-8 md:grid-cols-[1.2fr_1fr] md:p-14">
          <div><p className="eyebrow">For doctors</p><h2 className="mt-3 text-5xl sm:text-6xl" style={serif}>A patient who arrives <em>with the page.</em></h2>
            <ul className="mt-6">{DOCTOR.map(([k, v]) => <li key={k} className="grid grid-cols-[7.5rem_1fr] gap-2 border-t border-[#2a1b33]/25 py-3"><b style={serif} className="text-2xl font-normal">{k}</b><span>{v}</span></li>)}</ul>
            <p className="mt-3 text-sm opacity-75">Your judgement stays where it is. There is no clinician account yet.</p></div>
          <Guide pose="explain" viewBox="60 20 340 400" className="mx-auto -mb-14 w-3/4 md:w-full" aria-hidden />
        </div>
      </section>

      <section id="privacy" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20">
        <p className="eyebrow">Privacy and trust</p><h2 className="mt-3 max-w-3xl text-5xl sm:text-6xl" style={serif}>Sealed, until <em>you</em> open it.</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2">{TRUST.map(([t, d], i) => <div key={t} className="relative border border-dashed border-[#2a1b33]/40 bg-[#fbf5e8] p-6"><span className="absolute -top-3 right-5 rounded-full px-3 py-0.5 text-xs font-bold" style={{ background: BLUSH }}>{i + 1} of {TRUST.length}</span><h3 className="text-3xl" style={serif}>{t}</h3><p className="mt-2">{d}</p></div>)}</div>
        <p className="mt-6 max-w-2xl text-sm opacity-80">{LIMITS}</p>
      </section>

      <section className="px-5 py-24 text-center"><p style={hand} className="text-3xl text-[#c4573f]">last page</p><h2 className="mt-2 text-6xl sm:text-8xl" style={serif}>Begin your story.</h2><a href={START} className="mt-8 inline-flex min-h-12 items-center rounded-full bg-[#2a1b33] px-8 font-semibold text-[#fbf5e8]">Get started</a></section>
      <footer className="mx-auto max-w-6xl border-t border-[#2a1b33]/25 px-5 py-8 text-sm"><p>MediQora · Medical information, made human. {SAMPLE}</p></footer>
      <LabBar current="journal" />
    </div>
  )
}
