import { motion } from 'framer-motion'
import { Guide, type Pose } from '../character/Guide'
import { CHAPTERS } from './chapters'

const POSE: Pose[] = ['show', 'note', 'explain', 'listen']
const DATES = [[232, 150, 'Mar', 34], [352, 84, 'Jun', 28], [530, 84, 'Sep', 23], [662, 166, 'Nov', 18]] as const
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
      {DATES.map(([x, y, m, v], i) => (
        <g key={m}>
          <g transform={`rotate(${[-7, 5, -4, 6][i]} ${x} ${y})`} filter="url(#cast)">
            <rect x={x - 30} y={y + 2} width="60" height="70" rx="4" fill="#fffaf5" />
            <path d={`M${x - 20} ${y + 18}h40M${x - 20} ${y + 26}h28`} stroke="#d8c9e5" strokeWidth="3.5" strokeLinecap="round" />
            <text x={x} y={y + 56} textAnchor="middle" fontSize="28" fill={i === 3 ? '#a14529' : '#30243b'} style={serif}>{v}</text>
            <text x={x} y={y + 67} textAnchor="middle" fontSize="8" letterSpacing="1" fill="#6f6175" style={sans}>VITAMIN D</text>
          </g>
          <circle cx={x} cy={y} r={i === 3 ? 11 : 8} fill={i === 3 ? '#d9715a' : '#fffaf5'} stroke="#d9715a" strokeWidth="3.5" />
          <text x={x} y={y - 20} textAnchor="middle" fontSize="19" fill="#30243b" style={serif}>{m}</text>
        </g>
      ))}

      <Guide pose={POSE[on]} x="250" y="140" width="380" height="450" />

      {/* the desk */}
      <rect x="-3000" y="560" width="7000" height="900" fill="#30243b" />
      <rect x="-3000" y="560" width="7000" height="12" fill="#493859" />

      {/* earlier reports, kept behind the newest */}
      <g filter="url(#cast)">
        <rect x="14" y="306" width="220" height="280" rx="6" fill="#e9ddd0" transform="rotate(-13 124 446)" />
        <rect x="24" y="294" width="224" height="292" rx="6" fill="#f3e9d9" transform="rotate(-9 136 440)" />
      </g>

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

      {/* phone, mid photograph */}
      <g transform="rotate(-8 170 650)" filter="url(#cast)">
        <rect x="76" y="606" width="190" height="96" rx="18" fill="#1c1324" />
        <rect x="90" y="614" width="162" height="80" rx="7" fill="#6d4a8c" />
        <rect x="132" y="620" width="78" height="68" rx="3" fill="#fffaf5" />
        <path d="M142 634h58M142 646h44M142 658h52M142 670h36" stroke="#d8c9e5" strokeWidth="4" strokeLinecap="round" />
        <path d="M120 630v-10h12M222 620h12v10M234 678v10h-12M132 688h-12v-10" stroke="#f0a78f" strokeWidth="3" fill="none" />
        <circle cx="259" cy="654" r="4" fill="#493859" />
      </g>

      {/* chai */}
      <g filter="url(#cast)">
        <path d="M612 612h58l-8 84a8 8 0 0 1-8 7h-26a8 8 0 0 1-8-7z" fill="#fffaf5" fillOpacity=".35" />
        <path d="M616 636h50l-6 60a6 6 0 0 1-6 5h-26a6 6 0 0 1-6-5z" fill="#c98a5e" />
        <ellipse cx="641" cy="636" rx="25" ry="5" fill="#e2b489" />
        <path d="M628 648l4 44M654 648l-4 44" stroke="#fffaf5" strokeOpacity=".35" strokeWidth="3" />
      </g>
      <path d="M632 598c-10-12 10-18 0-32M652 600c-8-10 8-16 0-28" stroke="#fffaf5" strokeOpacity=".5" strokeWidth="3" fill="none" strokeLinecap="round" />

      {/* the appointment, circled */}
      <g transform="rotate(6 748 646)" filter="url(#cast)">
        <rect x="698" y="596" width="102" height="100" rx="10" fill="#fffaf5" />
        <path d="M698 624v-18a10 10 0 0 1 10-10h82a10 10 0 0 1 10 10v18z" fill="#d9715a" />
        <text x="749" y="616" textAnchor="middle" fontSize="13" letterSpacing="2" fill="#fffaf5" style={sans} fontWeight="700">TUE</text>
        <text x="749" y="676" textAnchor="middle" fontSize="46" fill="#30243b" style={serif}>17</text>
        <ellipse cx="749" cy="660" rx="34" ry="25" fill="none" stroke="#a14529" strokeWidth="3" transform="rotate(-10 749 660)" />
      </g>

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
