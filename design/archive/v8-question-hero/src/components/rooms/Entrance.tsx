import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useEffect, useState, type PointerEvent, type ReactNode } from 'react'
import { Doctor } from '../art/People'
import { Calendar, Keepsake, Note, Stethoscope } from '../art/Things'

type Part = 'doctor' | 'report' | 'scope' | 'story' | 'words' | 'private' | 'ask'

const CAPTIONS: Record<Part, string> = {
  doctor: 'Walk into your visit with your questions already written down.',
  report: 'Your report, rewritten in words you would actually use.',
  scope: 'What your doctor said, kept where you can find it again.',
  story: 'Every paper in date order, so you can see what changed.',
  words: 'Read it or hear it in English, Hindi or Punjabi.',
  private: 'We are building it to keep your name apart from your papers.',
  ask: 'The thing you only remember on the way home. Note it first.',
}

/* The report card keeps turning stiff phrases into ordinary ones. */
const PHRASES = [
  ['Within normal limits', 'Nothing here looks unusual.'],
  ['Cannot be ruled out', 'They are not sure yet.'],
  ['Follow-up advised', 'They want to look again.'],
]

const TICKER = ['Bring a photo', 'Plain words', 'Your language', 'Hear it aloud', 'Then and now', 'What changed', 'Questions ready', 'Yours alone']

const GREETINGS = ['hello', 'नमस्ते', 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ']

function Piece({ id, on, set, depth, x, y, className, delay, children }: { id: Part; on: Part; set: (p: Part) => void; depth: number; x: MotionValue<number>; y: MotionValue<number>; className: string; delay: number; children: ReactNode }) {
  const dx = useTransform(x, (v) => v * depth)
  const dy = useTransform(y, (v) => v * depth)
  return (
    <motion.div style={{ x: dx, y: dy }} className={`absolute ${className} ${on === id ? 'z-20' : ''}`}>
      <motion.button
        type="button" aria-label={CAPTIONS[id]} aria-pressed={on === id}
        onClick={() => set(id)} onMouseEnter={() => set(id)} onFocus={() => set(id)}
        initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: on === id ? 1.07 : 1 }}
        transition={{ delay: on === id ? 0 : delay, type: 'spring', stiffness: 180, damping: 15 }}
        className="block w-full"
      >
        <span className="bob block" style={{ animationDelay: `${-delay * 4}s` }}>{children}</span>
      </motion.button>
    </motion.div>
  )
}

export function Entrance() {
  const [on, setOn] = useState<Part>('report')
  const [n, setN] = useState(0)
  const still = useReducedMotion()
  useEffect(() => {
    if (still) return
    const t = setInterval(() => setN((v) => v + 1), 3200)
    return () => clearInterval(t)
  }, [still])

  // The pieces lean a little toward the pointer, like things on separate layers.
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const x = useSpring(px, { stiffness: 60, damping: 18 })
  const y = useSpring(py, { stiffness: 60, damping: 18 })
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (still || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    px.set((e.clientX - r.left) / r.width - 0.5)
    py.set((e.clientY - r.top) / r.height - 0.5)
  }
  const layer = { on, set: setOn, x, y }
  const [before, after] = PHRASES[n % PHRASES.length]

  return (
    <section id="top" onPointerMove={move} className="hero-wall relative flex flex-col overflow-hidden pt-20 lg:min-h-dvh">
      <div className="wrap grid flex-1 items-center gap-10 py-6 lg:grid-cols-[1fr_1.15fr] lg:gap-6">
        <div className="max-w-xl">
          <h1>
            <span className="sr-only">Your report says one thing. What does it mean?</span>
            <span aria-hidden className="flex min-h-[2.05em] items-end font-serif text-[clamp(3.4rem,7vw,6.6rem)] leading-[0.98] tracking-[-0.025em]">
              <motion.span key={n} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="block">“{before}.”</motion.span>
            </span>
            <span aria-hidden className="mt-4 block text-[clamp(1.6rem,2.8vw,2.5rem)] leading-tight font-semibold tracking-[-0.02em] text-emph" style={{ fontFamily: 'var(--font-sans)' }}>Okay, but meaning what?</span>
          </h1>
          <p className="mt-8 border-t-2 border-plum pt-6 text-xl leading-relaxed">Take a photo of the page. MediQora tells you what it says, in English, Hindi or Punjabi, and what to ask your doctor next.</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
            <a href="#papers" className="group inline-flex min-h-14 items-center gap-3 rounded-full bg-plum px-8 font-semibold text-porcelain hover:bg-plum-soft">Show me how <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" /></a>
            <a href="#private" className="inline-flex min-h-11 items-center font-semibold underline decoration-plum/30 decoration-2 underline-offset-8 hover:decoration-plum">Who sees my papers?</a>
          </div>
        </div>

        {/* The scene */}
        <div className="mx-auto w-full max-w-[38rem] lg:short:max-w-[31rem]">
        <div className="relative aspect-[10/9.4] w-full">
          <div aria-hidden className="absolute inset-x-[10%] top-[6%] bottom-0 overflow-hidden rounded-t-full bg-plum">
            <svg viewBox="0 0 200 220" preserveAspectRatio="xMidYMin slice" className="turn absolute inset-0 h-full w-full" fill="none" stroke="#d8c9e5">
              {[30, 50, 70, 92, 116].map((r, i) => <circle key={r} cx="100" cy="100" r={r} strokeOpacity={0.3 - i * 0.04} strokeDasharray={i % 2 ? '2 7' : undefined} />)}
            </svg>
            <div className="absolute bottom-[-18%] left-1/2 h-[55%] w-[120%] -translate-x-1/2 rounded-[50%] bg-plum-soft" />
          </div>

          {/* loose lines tying the pieces together */}
          <svg aria-hidden viewBox="0 0 100 94" className="absolute inset-0 h-full w-full" fill="none" stroke="#a14529" strokeWidth=".45" strokeLinecap="round">
            <path className="march" strokeDasharray="1.2 2.2" d="M22 13C34 2 48 1 60 4M82 24C94 34 95 46 90 56M13 70C4 62 5 56 9 52" />
            <path d="M5 26l1.200 3.400 3.400 1.200-3.400 1.200-1.200 3.400-1.200-3.400-3.400-1.200 3.400-1.200zM95 82l.8 2.200 2.200.8-2.200.8-.8 2.200-.8-2.200-2.200-.8 2.200-.8z" fill="#f0a78f" stroke="none" />
          </svg>

          <Piece {...layer} id="doctor" depth={8} delay={0.1} className="bottom-0 left-[23%] w-[54%] [&_.bob]:!animate-none"><Doctor className="block w-full" /></Piece>

          <Piece {...layer} id="report" depth={26} delay={0.3} className="top-[36%] -left-[1%] w-[37%] -rotate-6">
            <span className={`relative block rounded-2xl bg-card p-[8%] text-left shadow-lift ${on === 'report' ? 'ring-2 ring-coral' : ''}`}>
              <span aria-hidden className="tape -top-2.5 left-1/2 -ml-7 rotate-3" />
              <span className="block font-serif text-base sm:text-2xl">Your report</span>
              <span className="mt-2 block text-[0.65rem] text-muted line-through decoration-coral-deep decoration-2 sm:text-sm">{before}</span>
              <motion.span key={n} initial={{ clipPath: 'inset(0 100% 0 0)' }} animate={{ clipPath: 'inset(0 0% 0 0)' }} transition={{ duration: 0.9, delay: 0.2 }} className="mt-1.5 block rounded-lg bg-blush px-2 py-1.5 text-[0.7rem] leading-snug font-semibold sm:text-[0.95rem]">{after}</motion.span>
              <span aria-hidden className="absolute -right-3 -bottom-4 -rotate-12 rounded-full border-2 border-emph bg-card px-2 py-1 text-[0.55rem] font-bold tracking-widest text-emph uppercase sm:text-[0.65rem]">Explained</span>
            </span>
          </Piece>

          <Piece {...layer} id="words" depth={38} delay={0.45} className="top-[4%] left-[4%] w-[34%]">
            <span className={`relative mx-auto block w-fit rounded-2xl rounded-bl-none px-4 py-2 text-sm font-semibold whitespace-nowrap shadow-lift sm:px-5 sm:py-3 sm:text-xl ${on === 'words' ? 'bg-coral' : 'bg-card'}`}>
              <motion.span key={n} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="block">{GREETINGS[n % GREETINGS.length]}</motion.span>
            </span>
          </Piece>

          <Piece {...layer} id="scope" depth={46} delay={0.55} className="top-0 right-[1%] w-[27%] rotate-12"><span className="block aspect-[20/23] drop-shadow-xl"><Stethoscope /></span></Piece>
          <Piece {...layer} id="story" depth={32} delay={0.7} className="right-[-1%] bottom-[27%] w-[21%] rotate-6"><span className={`block aspect-[20/23] rounded-2xl bg-card p-1 shadow-lift ${on === 'story' ? 'ring-2 ring-coral' : ''}`}><Calendar /></span></Piece>
          <Piece {...layer} id="ask" depth={42} delay={0.85} className="right-[3%] bottom-[1%] w-[22%] -rotate-6"><span className={`block aspect-square rounded-full bg-lavender p-1 shadow-lift ${on === 'ask' ? 'ring-2 ring-coral' : ''}`}><Note /></span></Piece>
          <Piece {...layer} id="private" depth={50} delay={1} className="bottom-[2%] left-[3%] w-[19%] -rotate-6"><span className={`block aspect-square rounded-full bg-coral p-1.5 shadow-lift ${on === 'private' ? 'ring-2 ring-plum' : ''}`}><Keepsake /></span></Piece>
        </div>
        <p aria-live="polite" className="mt-3 min-h-12 text-center leading-snug text-soft lg:short:mt-1 lg:short:min-h-6">{CAPTIONS[on]}</p>
        </div>
      </div>

      {/* A ribbon of what it does */}
      <div className="ribbon relative z-10 -mx-4 mb-4 -rotate-1 overflow-hidden bg-plum py-3 text-porcelain">
        <div className="ribbon-track flex w-max font-serif text-2xl">
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0">
              {TICKER.map((t) => <li key={t} className="flex items-center gap-6 pr-6 whitespace-nowrap">{t}<span aria-hidden className="text-base text-coral">✦</span></li>)}
            </ul>
          ))}
        </div>
      </div>
    </section>
  )
}
