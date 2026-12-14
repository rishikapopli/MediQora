/**
 * MediQora's guide, a doctor character for use across the product.
 * Her constants: the coral glasses, the high bun with its coral pin, the porcelain coat over plum.
 * Draws in a 380 x 450 box with the desk line at y = 420.
 */
export type Pose = 'show' | 'note' | 'explain' | 'listen'

const SKIN = '#c58b6f'
const SKIN_SHADE = '#ad735a'
const HAIR = '#241a2d'
const COAT = '#fffaf5'
const COAT_SHADE = '#e7d8cd'

/* Her reaching arm: sleeve path, hand position and hand angle for each pose. */
const ARM: Record<Pose, { sleeve: string; hand: [number, number, number] }> = {
  show: { sleeve: 'M92 300C74 366 70 388 48 368', hand: [40, 360, -52] },
  note: { sleeve: 'M290 300C320 376 352 372 374 326', hand: [378, 314, 34] },
  explain: { sleeve: 'M288 304C330 392 366 350 340 292', hand: [336, 278, -8] },
  listen: { sleeve: 'M92 300C68 420 120 414 168 408', hand: [180, 406, 88] },
}
const MOUTH: Record<Pose, string> = {
  show: 'M172 178q18 9 36-2',
  note: 'M175 179q15 6 30 0',
  explain: 'M173 176q17 18 34 0q-17 5-34 0z',
  listen: 'M172 176q18 13 36 0',
}

export function Guide({ pose = 'listen', ...box }: { pose?: Pose } & React.SVGProps<SVGSVGElement>) {
  const arm = ARM[pose]
  const [hx, hy, turn] = arm.hand
  return (
    <svg viewBox="0 0 380 450" overflow="visible" {...box}>
      {/* bun and pin */}
      <circle cx="240" cy="62" r="33" fill={HAIR} />
      <path d="M222 44c18-6 34 4 40 18M218 56c14-4 26 2 32 12" stroke="#493859" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M214 40l54 24" stroke="#f0a78f" strokeWidth="6" strokeLinecap="round" />
      <circle cx="270" cy="65" r="7" fill="#f0a78f" />
      <path d="M128 132c-6-62 24-92 64-92s72 28 66 94c-2 26-8 46-14 58h-102c-8-14-12-36-14-60z" fill={HAIR} />

      {/* coat, blouse, neck */}
      <path d="M46 470c2-122 40-206 106-230l38-12 40 12c64 24 102 108 104 230z" fill={COAT} />
      <path d="M262 258c46 36 70 110 72 212h-52c4-90-4-160-20-212z" fill={COAT_SHADE} />
      <path d="M158 236l34 108 32-108-32-10z" fill="#6d4a8c" />
      <path d="M170 186h42v48c-12 16-30 16-42 0z" fill={SKIN_SHADE} />
      <path d="M158 234l-28 34 34 24-16 20 44 66M224 234l28 34-34 24 16 20-42 66" stroke="#d9b8a6" strokeWidth="2.5" fill="none" strokeLinejoin="round" />
      <path d="M192 378v92" stroke="#d9b8a6" strokeWidth="2.5" />
      <g transform="translate(262 330)">
        <rect x="-4" y="0" width="34" height="42" rx="4" fill="none" stroke="#d9b8a6" strokeWidth="2.5" />
        <path d="M6-10v24M16-6v20" stroke="#30243b" strokeWidth="4.5" strokeLinecap="round" />
      </g>

      {/* face */}
      <ellipse cx="135" cy="142" rx="9" ry="13" fill={SKIN} />
      <path d="M136 124c0-44 24-64 56-64 36 0 56 26 54 68-2 46-28 80-55 80-30 0-55-38-55-84z" fill={SKIN} />
      <path d="M214 68c22 10 33 32 32 60-2 40-22 72-46 79 20-24 28-50 28-80 0-24-4-44-14-59z" fill={SKIN_SHADE} opacity=".55" />
      <path d="M132 148c-16-70 14-108 62-108 46 0 70 34 66 96-10-18-18-38-22-52-24 26-62 40-102 36-1 9-2 18-4 28z" fill={HAIR} />
      <path d="M150 74c16-18 42-24 66-16" stroke="#493859" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="135" cy="157" r="4" fill="#f0a78f" />

      <g stroke={HAIR} strokeWidth="3.2" fill="none" strokeLinecap="round">
        <path d={pose === 'note' ? 'M153 113q14-9 27-3M202 114q13-2 26 5' : 'M153 117q14-8 27-2M203 115q13-6 26 1'} />
      </g>
      <g fill={HAIR}>
        <ellipse cx="167" cy="134" rx="3.6" ry="4.2" /><ellipse cx="215" cy="134" rx="3.6" ry="4.2" />
      </g>
      <path d="M192 130c-1 14-3 24-8 31q6 5 13 2" stroke={SKIN_SHADE} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d={MOUTH[pose]} stroke="#6f2f33" strokeWidth="3.6" fill={pose === 'explain' ? '#6f2f33' : 'none'} strokeLinecap="round" strokeLinejoin="round" />
      <g fill="#fff" fillOpacity=".12" stroke="#d9715a" strokeWidth="3.4">
        <rect x="149" y="121" width="37" height="28" rx="13" /><rect x="197" y="121" width="37" height="28" rx="13" />
        <path d="M186 130q5.5-5 11 0M149 130l-13 4M234 130l12 2" fill="none" />
      </g>

      {/* stethoscope, worn round the neck: chest piece on one side, earpieces on the other */}
      <g fill="none" strokeLinecap="round">
        <path d="M171 212C146 228 134 268 138 326M212 212C236 228 242 262 238 296" stroke="#30243b" strokeWidth="9" />
        <path d="M238 296c-16 14-20 38-12 62M238 296c16 14 20 38 12 62" stroke="#8d8796" strokeWidth="5.5" />
        <path d="M225 334q13 7 26 0" stroke="#8d8796" strokeWidth="3" />
        <path d="M226 358l5 11M250 358l-5 11" stroke="#30243b" strokeWidth="10" />
        <circle cx="238" cy="296" r="6" fill="#30243b" />
        <path d="M138 322v10" stroke="#8d8796" strokeWidth="8" />
        <circle cx="138" cy="352" r="22" fill="#8d8796" />
        <circle cx="138" cy="352" r="17" fill="#e4dfea" />
        <circle cx="138" cy="352" r="10" fill="#c9c1d6" />
      </g>

      {/* the arm that moves */}
      <path d={arm.sleeve} stroke={COAT_SHADE} strokeWidth="50" fill="none" strokeLinecap="round" />
      <path d={arm.sleeve} stroke={COAT} strokeWidth="44" fill="none" strokeLinecap="round" />
      <g transform={`translate(${hx} ${hy}) rotate(${turn})`}>
        {pose === 'explain' ? (
          /* an open hand, every finger up */
          <g stroke={SKIN} strokeLinecap="round" fill={SKIN}>
            <path d="M-8-4L-13-27M-2-7L-3-33M5-7L7-32M10-3L16-25" strokeWidth="7" />
            <path d="M-10 6L-23-7" strokeWidth="9" />
            <path d="M-13 14c-3-10-1-20 4-23h19c6 7 6 17 2 25-7 6-19 5-25-2z" stroke="none" />
          </g>
        ) : (
          /* a closed, relaxed hand */
          <>
            {(pose === 'show' || pose === 'note') && <path d="M-4 6L10-46" stroke="#30243b" strokeWidth="6" strokeLinecap="round" />}
            <path d="M-13 14c-6-12-4-26 6-30s20 2 21 13-2 19-9 22-15 1-18-5z" fill={SKIN} />
            <path d="M-6-8c6-4 12-3 16 2M-8 0c6-3 12-2 17 2" stroke={SKIN_SHADE} strokeWidth="2.2" fill="none" strokeLinecap="round" />
          </>
        )}
      </g>
    </svg>
  )
}
