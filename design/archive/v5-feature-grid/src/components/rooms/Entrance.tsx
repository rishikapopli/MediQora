import { ArrowRight, AudioLines, FileSearch, FileText, FileUp, GitCompareArrows, History, Languages, LockKeyhole, MessageCircleQuestion, Volume2, WandSparkles } from 'lucide-react'
import { motion } from 'framer-motion'
import { useState, type ReactNode } from 'react'

/* The ten features, laid out as on the product's own feature sheet: four above, one each side, four below. */

const say = (text: string, lang = 'en-IN') => {
  if (!('speechSynthesis' in window)) return
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = lang
  speechSynthesis.speak(u)
}

const chip = 'min-h-10 rounded-full border border-plum/25 px-4 text-sm font-semibold hover:border-plum'
const slip = 'rounded-md border border-rule bg-porcelain p-3 text-left font-mono text-xs leading-relaxed sm:text-sm'

function Multilingual() {
  const lines = {
    'en-IN': ['English', 'Your liver shows a little extra fat.'],
    'hi-IN': ['हिन्दी', 'आपके लिवर में थोड़ी अधिक चर्बी दिखी है।'],
    'pa-IN': ['ਪੰਜਾਬੀ', 'ਤੁਹਾਡੇ ਜਿਗਰ ਵਿੱਚ ਥੋੜ੍ਹੀ ਵਾਧੂ ਚਰਬੀ ਦਿਖੀ ਹੈ।'],
  } as const
  const [l, setL] = useState<keyof typeof lines>('hi-IN')
  return (
    <>
      <div className="flex justify-center gap-2">
        {(Object.keys(lines) as (keyof typeof lines)[]).map((k) => (
          <button key={k} type="button" aria-pressed={l === k} onClick={() => setL(k)} className={`${chip} ${l === k ? '!border-plum bg-plum text-porcelain' : ''}`}>{lines[k][0]}</button>
        ))}
      </div>
      <p lang={l} className="mt-4 font-serif text-2xl">{lines[l][1]}</p>
    </>
  )
}

function Voice() {
  const text = 'Your haemoglobin is inside the range printed by your lab.'
  return (
    <>
      <p className="font-serif text-2xl">“{text}”</p>
      <button type="button" onClick={() => say(text)} className={`${chip} mt-4 inline-flex items-center gap-2`}><Volume2 size={16} /> Hear it</button>
      <p className="mt-2 text-xs text-muted">Asking by voice is planned too.</p>
    </>
  )
}

function Privacy() {
  const [hide, setHide] = useState(true)
  return (
    <>
      <p className={slip}>Patient: {hide ? '██████████' : 'Asha Verma'}<br />Phone: {hide ? '██████████' : '98XXX XX210'}<br />S. FERRITIN: 18 ng/mL</p>
      <button type="button" aria-pressed={hide} onClick={() => setHide(!hide)} className={`${chip} mt-3`}>{hide ? 'Show details' : 'Mask details'}</button>
      <p className="mt-2 text-xs text-muted">Masking is designed and being tested, not live.</p>
    </>
  )
}

function Questions() {
  const [n, setN] = useState<string[]>([])
  return (
    <div className="space-y-2 text-left">
      {['Does the extra liver fat need follow-up?', 'When should I repeat this blood test?'].map((q) => (
        <label key={q} className="flex gap-3 rounded-md border border-rule p-3 text-sm has-checked:bg-blush"><input type="checkbox" className="h-4 w-4 accent-plum" onChange={(e) => setN((p) => (e.target.checked ? [...p, q] : p.filter((x) => x !== q)))} />{q}</label>
      ))}
      <p className="text-center text-xs text-muted" aria-live="polite">{n.length} chosen for your visit</p>
    </div>
  )
}

const FEATURES: { name: string; short: string; line: string; Icon: typeof FileUp; room: string; demo: ReactNode }[] = [
  { name: 'Report upload', short: 'PDFs, images, scans', line: 'Bring PDFs, images and scanned reports into one place.', Icon: FileUp, room: '#intake', demo: <div className="flex flex-wrap justify-center gap-3">{['blood_test.pdf', 'report_photo.jpg', 'scanned_page.png'].map((f) => <span key={f} className={`${slip} inline-flex items-center gap-2`}><FileText size={16} />{f}</span>)}</div> },
  { name: 'Smart OCR', short: 'Reads photos and scans', line: 'Text is read from scanned or photographed reports.', Icon: FileSearch, room: '#intake', demo: <div className="grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr]"><p className={`${slip} -rotate-2 text-muted`}>L1VER: Grade | fatty<br />changes in 1iver.</p><ArrowRight className="mx-auto rotate-90 sm:rotate-0" size={18} /><p className={slip}>Liver: Grade I fatty changes in liver.</p></div> },
  { name: 'AI simplification', short: 'Plain words', line: 'Medical terms and abbreviations become everyday language, keeping the meaning and the doubt.', Icon: WandSparkles, room: '#reading', demo: <div className="space-y-2"><p className={slip}>“Hepatomegaly cannot be excluded.”</p><p className="font-serif text-2xl">The liver might be enlarged. The report is not sure.</p></div> },
  { name: 'Report explained', short: 'What your report says', line: 'A structured “What your report says”, finding by finding.', Icon: FileText, room: '#reading', demo: <dl className="text-left text-sm">{[['Liver', 'A little extra fat, lowest grade.'], ['Kidneys', 'A small stone is not ruled out.'], ['Spleen', 'Normal size.']].map(([k, v]) => <div key={k} className="grid grid-cols-[5rem_1fr] border-t border-rule py-2"><dt className="font-semibold">{k}</dt><dd>{v}</dd></div>)}</dl> },
  { name: 'Multilingual support', short: 'English, Hindi, Punjabi', line: 'The same explanation in the language you think in.', Icon: Languages, room: '#reading', demo: <Multilingual /> },
  { name: 'Report history', short: 'Every report, by date', line: 'Earlier reports stay together, so you can go back to them.', Icon: History, room: '#gallery', demo: <ol className="flex justify-between border-t-2 border-plum pt-3 text-sm">{['Nov 2025', 'Mar 2026', 'Jul 2026', 'Nov 2026'].map((d) => <li key={d} className="relative before:absolute before:-top-[1.15rem] before:left-1/2 before:h-3 before:w-3 before:-translate-x-1/2 before:rounded-full before:bg-coral">{d}</li>)}</ol> },
  { name: 'Voice access', short: 'Speak and listen', line: 'Listen to explanations instead of reading them.', Icon: AudioLines, room: '#reading', demo: <Voice /> },
  { name: 'Report comparison', short: 'What changed', line: 'Documented changes and repeating findings across dates.', Icon: GitCompareArrows, room: '#gallery', demo: <div className={slip}>Ferritin 22 → 18 &nbsp; <b>lower</b><br />Liver: Grade I → Grade I &nbsp; <b>unchanged</b><br />Kidney stone ? &nbsp; <b>new mention</b></div> },
  { name: 'Privacy and security', short: 'Privacy first', line: 'Personal details are kept apart from the medical content.', Icon: LockKeyhole, room: '#cloakroom', demo: <Privacy /> },
  { name: 'Doctor questions', short: 'Ready for your visit', line: 'Questions drawn from your report, for you to choose from.', Icon: MessageCircleQuestion, room: '#visit', demo: <Questions /> },
]

/* Where each case sits on the four-column wall. */
const PLACE = [
  'lg:col-start-1 lg:row-start-1', 'lg:col-start-2 lg:row-start-1', 'lg:col-start-3 lg:row-start-1', 'lg:col-start-4 lg:row-start-1',
  'lg:col-start-1 lg:row-start-2', 'lg:col-start-4 lg:row-start-2',
  'lg:col-start-1 lg:row-start-3', 'lg:col-start-2 lg:row-start-3', 'lg:col-start-3 lg:row-start-3', 'lg:col-start-4 lg:row-start-3',
]

export function Entrance() {
  const [on, setOn] = useState<number | null>(null)
  const f = on === null ? null : FEATURES[on]
  return (
    <section id="top" className="gallery-wall flex flex-col pt-20 pb-4 lg:h-[max(100dvh,44rem)]">
      <div className="wrap grid flex-1 grid-cols-2 gap-3 lg:min-h-0 lg:grid-cols-4 lg:grid-rows-[minmax(0,1fr)_22.5rem_minmax(0,1fr)] lg:gap-3">
        {/* The central vitrine */}
        <div className="order-first col-span-2 flex min-h-80 flex-col items-center justify-center border border-plum/20 bg-card p-6 text-center shadow-lift lg:overflow-y-auto lg:p-3 lg:order-none lg:col-start-2 lg:row-start-2 lg:min-h-0">
          {f === null ? (
            <>
              <p className="eyebrow">The museum of your medical records</p>
              <h1 className="mt-3 text-[clamp(2.4rem,3.9vw,3.8rem)] leading-[0.95] tracking-[-0.02em]">Every result deserves <em className="text-emph">a caption.</em></h1>
              <p className="mt-3 text-sm text-soft">Ten exhibits, one for each thing MediQora does. Open any case.</p>
            </>
          ) : (
            <motion.div key={on} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-lg">
              <p className="eyebrow">Exhibit {on! + 1} · {f.name}</p>
              <p className="mx-auto mt-1 mb-3 max-w-md text-sm text-soft">{f.line}</p>
              {f.demo}
              <div className="mt-3 flex justify-center gap-5 text-sm font-semibold">
                <a href={f.room} className="inline-flex min-h-9 items-center gap-1 underline underline-offset-4">Visit its room <ArrowRight size={14} /></a>
                <button type="button" onClick={() => setOn(null)} className="min-h-9 text-muted hover:text-plum">Close case</button>
              </div>
            </motion.div>
          )}
        </div>

        {FEATURES.map(({ name, short, Icon }, i) => (
          <button key={name} type="button" aria-pressed={on === i} onClick={() => setOn(i)} className={`group relative flex min-h-36 flex-col items-center justify-center gap-1 lg:short:flex-row lg:short:gap-3 border p-3 text-center transition-[background-color,translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lift lg:min-h-0 ${PLACE[i]} ${on === i ? 'border-plum bg-plum text-porcelain' : 'border-plum/20 bg-card/70'}`}>
            <span className="absolute top-2 left-3 font-serif text-sm opacity-60">{String(i + 1).padStart(2, '0')}</span>
            <span className={`mb-1 grid h-14 w-14 shrink-0 place-items-center rounded-full lg:short:mb-0 lg:short:h-11 lg:short:w-11 border ${on === i ? 'border-coral bg-coral text-plum-deep' : 'border-plum/25 bg-lilac group-hover:bg-blush'}`}><Icon size={26} strokeWidth={1.4} /></span>
            <span className="font-serif text-xl leading-tight sm:text-2xl">{name}</span>
            <span className={`text-xs lg:short:hidden ${on === i ? 'text-lavender' : 'text-muted'}`}>{short}</span>
          </button>
        ))}
      </div>
      <p className="wrap mt-3 text-center text-xs text-muted">Early preview. Every person and value shown is fictional. MediQora explains reports; it does not diagnose.</p>
    </section>
  )
}
