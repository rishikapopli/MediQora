import { motion } from 'framer-motion'
import { Guide, type Pose } from '../character/Guide'
import { CHAPTERS } from './chapters'

const POSE: Pose[] = ['show', 'note', 'explain', 'listen']
const DATES = [[232, 150, 'Mar'], [352, 84, 'Jun'], [530, 84, 'Sep'], [662, 166, 'Nov']] as const
const sans = { fontFamily: 'var(--font-sans)' }
const serif = { fontFamily: 'var(--font-serif)' }

/** An object on the desk. The one being talked about rises and takes a coral edge. */
function Prop({ i, on, pick, children }: { i: number; on: number; pick: (i: number) => void; children: React.ReactNode }) {
  return (
    <motion.g
      role="button" tabIndex={0} aria-label={CHAPTERS[i].title} aria-pressed={on === i}
      onClick={() => pick(i)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), pick(i))}
      animate={{ y: on === i ? -14 : 0 }} transition={{ type: 'spring', stiffness: 160, damping: 16 }}
      className="cursor-pointer"
    >
      {children}
    </motion.g>
  )
}

export function Scene({ on, pick }: { on: number; pick: (i: number) => void }) {
  const edge = (i: number) => ({ stroke: on === i ? '#d9715a' : 'none', strokeWidth: 3 })
  return (
    <svg viewBox="0 0 820 720" className="scene h-auto w-full overflow-visible" aria-label="A doctor at her desk with a sample lab report, a result, an explanation and a question card">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c9b4de" /><stop offset="1" stopColor="#e6dcef" /></linearGradient>
        <filter id="cast" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#30243b" floodOpacity=".24" /></filter>
      </defs>

      {/* the window */}
      <path d="M170 600V300a270 270 0 0 1 540 0v300z" fill="url(#sky)" />
      <path d="M188 600V300a252 252 0 0 1 504 0v300" fill="none" stroke="#fffaf5" strokeOpacity=".55" strokeWidth="2" />

      {/* the story: one thread through the dated reports */}
      <motion.path d="M60 318C92 242 152 182 232 150c48-20 62-60 120-66 56-16 122-16 178 0 60 16 102 42 132 82 36 50 84 62 142 40" fill="none" stroke="#d9715a" strokeWidth="3.5" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.8, ease: 'easeInOut' }} />
      {DATES.map(([x, y, m], i) => (
        <g key={m}>
          <circle cx={x} cy={y} r={i === 3 ? 11 : 8} fill={i === 3 ? '#d9715a' : '#fffaf5'} stroke="#d9715a" strokeWidth="3.5" />
          <text x={x} y={y - 20} textAnchor="middle" fontSize="19" fill="#30243b" style={serif}>{m}</text>
        </g>
      ))}

      <Guide pose={POSE[on]} x="250" y="140" width="380" height="450" />

      {/* the desk */}
      <rect x="-3000" y="560" width="7000" height="900" fill="#30243b" />
      <rect x="-3000" y="560" width="7000" height="12" fill="#493859" />

      {/* 1. the report, standing */}
      <Prop i={0} on={on} pick={pick}>
        <g transform="rotate(-5 150 440)" filter="url(#cast)">
          <rect x="34" y="286" width="232" height="300" rx="6" fill="#fffdf9" {...edge(0)} />
          <text x="56" y="320" fontSize="12" letterSpacing="2" fill="#6f6175" style={sans}>SAMPLE LAB · 14 NOV</text>
          <text x="56" y="352" fontSize="28" fill="#30243b" style={serif}>Blood test</text>
          <path d="M56 368h188" stroke="#30243b" strokeWidth="2" />
          {[['Haemoglobin', '12.6'], ['TSH', '2.1'], ['Vitamin D', '18'], ['Ferritin', '22'], ['Calcium', '9.4']].map(([k, v], i) => (
            <g key={k} transform={`translate(0 ${398 + i * 36})`} style={sans} fill="#30243b" fontSize="17">
              {i === 2 && <rect x="48" y="-21" width="204" height="31" rx="5" fill="#f9c9b6" />}
              <text x="56" fontWeight={i === 2 ? 700 : 400}>{k}</text>
              <text x="244" textAnchor="end" fontWeight={i === 2 ? 700 : 400}>{v}</text>
              <path d="M56 14h188" stroke="#eadfd5" />
            </g>
          ))}
        </g>
      </Prop>

      {/* 2. the result, a printed slip */}
      <Prop i={1} on={on} pick={pick}>
        <g transform="translate(0 -22) rotate(4 704 480)" filter="url(#cast)">
          <path d="M604 396h200v172l-10-7-10 7-10-7-10 7-10-7-10 7-10-7-10 7-10-7-10 7-10-7-10 7-10-7-10 7-10-7-10 7-10-7-10 7-10-7-10 7z" fill="#f3e9d9" {...edge(1)} />
          <text x="624" y="428" fontSize="17" fill="#30243b" style={sans} fontWeight="700">Vitamin D</text>
          <text x="624" y="488" fontSize="62" fill="#30243b" style={serif}>18</text>
          <text x="686" y="488" fontSize="15" fill="#6f6175" style={sans}>ng/mL</text>
          <rect x="624" y="508" width="160" height="10" rx="5" fill="#e0d3c8" />
          <rect x="668" y="508" width="116" height="10" rx="5" fill="#a9b68a" />
          <circle cx="646" cy="513" r="10" fill="#d9715a" stroke="#fffaf5" strokeWidth="3" />
          <text x="668" y="540" fontSize="13" fill="#6f6175" style={sans}>lab range 30–100</text>
        </g>
      </Prop>

      {/* 3. the explanation, the digital layer */}
      <Prop i={2} on={on} pick={pick}>
        <g filter="url(#cast)">
          <path d="M592 222h212a16 16 0 0 1 16 16v96a16 16 0 0 1-16 16H628l-30 26 4-26h-10a16 16 0 0 1-16-16v-96a16 16 0 0 1 16-16z" fill="#fffaf5" {...edge(2)} />
          <circle cx="599" cy="247" r="6" fill="#d9715a" />
          <text x="613" y="252" fontSize="12" letterSpacing="2" fill="#6d4a8c" style={sans} fontWeight="700">IN PLAIN WORDS</text>
          <g fontSize="20" fill="#30243b" style={serif}>
            <text x="594" y="282">Your vitamin D is below</text>
            <text x="594" y="306">your lab’s range. Ask</text>
            <text x="594" y="330">your doctor about it.</text>
          </g>
        </g>
      </Prop>

      {/* 4. the question card, in front */}
      <Prop i={3} on={on} pick={pick}>
        <g filter="url(#cast)">
          <path d="M318 706l14-112h240l14 112z" fill="#f0a78f" {...edge(3)} />
          <text x="452" y="624" textAnchor="middle" fontSize="12" letterSpacing="2.4" fill="#30243b" style={sans} fontWeight="700">ASK ON TUESDAY</text>
          <g fontSize="24" fill="#30243b" style={serif} textAnchor="middle">
            <text x="452" y="657">Should we check my</text>
            <text x="452" y="686">vitamin D again?</text>
          </g>
        </g>
      </Prop>
    </svg>
  )
}
