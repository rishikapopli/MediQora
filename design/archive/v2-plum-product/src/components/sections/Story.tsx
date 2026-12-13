import { AnimatePresence, motion } from 'framer-motion'
import { useState, type ReactNode } from 'react'
import { Blob, Bloom, Scribble, Sprig } from '../ui/Art'
import { Reveal } from '../ui/Reveal'

const sheet = 'bg-card p-5 text-plum shadow-lift'

const CHAPTERS: { title: string; text: string; tone: string; art: ReactNode }[] = [
  {
    title: 'Understanding medical terminology',
    text: 'Abbreviations and clinical phrasing, unpacked beside the words your report used.',
    tone: 'text-blush',
    art: (
      <div className="relative w-full max-w-sm">
        <p className="font-serif text-7xl italic sm:text-8xl">hepatic<br />steatosis</p>
        <Scribble className="absolute -top-2 -left-3 h-28 w-[85%] text-emph" />
        <p className="mt-4 ml-10 max-w-64 border-l-2 border-emph pl-4 text-lg">“Fatty liver”: extra fat stored in liver cells. How much it matters is for your doctor to judge.</p>
      </div>
    ),
  },
  {
    title: 'Discovering health patterns',
    text: 'A single reading is a dot. Several of them have a shape worth noticing.',
    tone: 'text-moss',
    art: (
      <svg viewBox="0 0 360 240" className="w-full max-w-md" role="img" aria-label="Vitamin D rising over four reports: 14, 22, 31, 36">
        <rect x="20" y="30" width="320" height="100" fill="var(--color-card)" opacity="0.6" />
        <path d="M30 196C90 186 95 158 130 150S190 108 230 102 300 82 330 74" fill="none" stroke="var(--color-plum)" strokeWidth="2.5" />
        {[[30, 196, 14], [130, 150, 22], [230, 102, 31], [330, 74, 36]].map(([x, y, v]) => (
          <g key={v}>
            <circle cx={x} cy={y} r="7" fill="var(--color-coral)" stroke="var(--color-plum)" strokeWidth="1.5" />
            <text x={x} y={y - 16} textAnchor="middle" fontSize="22" fontFamily="var(--font-serif)" fill="var(--color-plum)">{v}</text>
          </g>
        ))}
        <text x="24" y="232" fontSize="13" fill="var(--color-plum)">Vitamin D, ng/mL · March 2025 to November 2026</text>
      </svg>
    ),
  },
  {
    title: 'Comparing multiple reports',
    text: 'What changed, what stayed, what is new, and what one report no longer mentions.',
    tone: 'text-clay',
    art: (
      <div className="relative h-64 w-full max-w-sm">
        <div className={`absolute top-0 left-0 w-56 -rotate-6 ${sheet}`}>
          <p className="eyebrow">June 2025</p>
          <p className="mt-3 font-serif text-2xl">“Grade I fatty changes.”</p>
        </div>
        <div className={`absolute right-0 bottom-0 w-60 rotate-3 ${sheet}`}>
          <p className="eyebrow">November 2026</p>
          <p className="mt-3 font-serif text-2xl">“Grade <span className="bg-blush">I–II</span> fatty changes.”</p>
          <p className="mt-3 inline-block rounded-full bg-blush px-3 py-1 text-xs font-semibold text-emph">Changed wording</p>
        </div>
      </div>
    ),
  },
  {
    title: 'Researching medical conditions',
    text: 'Conditions, tests and medicines, with a source you can open and read yourself.',
    tone: 'text-lavender',
    art: (
      <div className="w-full max-w-sm">
        {['Hypothyroidism', 'Fatty liver disease', 'Vitamin D deficiency'].map((t, i) => (
          <div key={t} className={`${sheet} -mt-2`} style={{ marginLeft: i * 28, rotate: `${(i - 1) * 2}deg` }}>
            <p className="font-serif text-2xl">{t}</p>
            <p className="text-xs text-muted">Source named on every answer</p>
          </div>
        ))}
      </div>
    ),
  },
  {
    title: 'Finding questions to ask',
    text: 'Start from what your report says, then put it in your own words.',
    tone: 'text-blush',
    art: (
      <div className="w-full max-w-sm space-y-4 font-serif text-2xl leading-snug">
        <p className="mr-8 rounded-3xl rounded-bl-none bg-card p-5 shadow-lift">What could be behind the change in my TSH?</p>
        <p className="ml-10 rounded-3xl rounded-br-none bg-plum p-5 text-porcelain shadow-lift">Should any test be repeated, and when?</p>
        <p className="mr-4 rounded-3xl rounded-bl-none bg-card p-5 shadow-lift">Could this relate to how tired I feel?</p>
      </div>
    ),
  },
  {
    title: 'Preparing for doctor consultations',
    text: 'One page that says where you have been, so the visit can be about what comes next.',
    tone: 'text-moss',
    art: (
      <div className={`w-full max-w-xs rotate-2 ${sheet}`}>
        <p className="border-b-2 border-plum pb-2 font-serif text-3xl">Visit brief</p>
        {['Latest results', 'What changed', 'Current medicines', 'My three questions'].map((t) => (
          <p key={t} className="flex items-center gap-3 border-b border-rule py-3 text-sm"><span aria-hidden className="h-4 w-4 rounded-full bg-moss" />{t}</p>
        ))}
      </div>
    ),
  },
]

function Artwork({ index }: { index: number }) {
  const c = CHAPTERS[index]
  return (
    <div className="relative grid min-h-[22rem] place-items-center overflow-hidden px-4 py-12 lg:min-h-[27rem] lg:overflow-visible">
      <Blob className={`absolute inset-0 h-full w-full transition-colors duration-700 ${c.tone}`} />
      <Bloom className="drift absolute top-4 right-6 h-14 w-14 text-coral" />
      <Sprig className="drift-slow absolute -bottom-6 -left-2 h-48 w-28 -rotate-12 text-plum" leaf="var(--color-plum-soft)" />
      <AnimatePresence mode="wait">
        <motion.div key={index} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35 }} className="relative flex w-full justify-center">
          {c.art}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export function Story() {
  const [i, setI] = useState(0)
  return (
    <section id="features" className="py-24 lg:py-36">
      <div className="wrap">
        <div className="grid items-end gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Reveal>
            <p className="eyebrow">More than reports</p>
            <h2 className="display mt-5">Your health is a<br /><em className="text-emph">larger story.</em></h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="max-w-md text-lg leading-relaxed text-soft">MediQora connects your reports, history, and questions, so you can see the bigger picture, not just isolated results.</p>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <ol className="border-t border-plum">
            {CHAPTERS.map((ch, n) => (
              <li key={ch.title} className="border-b border-rule">
                <button type="button" aria-expanded={n === i} onClick={() => setI(n)} className="group flex w-full items-baseline gap-5 py-4 text-left">
                  <span className={`w-6 font-serif text-lg italic ${n === i ? 'text-emph' : 'text-muted'}`}>{n + 1}</span>
                  <span className={`flex-1 font-serif text-2xl leading-tight transition-[translate,color] duration-300 sm:text-[1.75rem] ${n === i ? '' : 'text-muted group-hover:translate-x-1.5 group-hover:text-plum'}`}>{ch.title}</span>
                </button>
                {n === i && (
                  <>
                    <p className="pb-5 pl-11 text-soft">{ch.text}</p>
                    <div className="pb-6 lg:hidden"><Artwork index={n} /></div>
                  </>
                )}
              </li>
            ))}
          </ol>

          <div className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
            <Artwork index={i} />
          </div>
        </div>
      </div>
    </section>
  )
}
