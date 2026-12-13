/** Everyday things, not instruments. Each stands for something MediQora does. */
const art = 'h-full w-full overflow-visible'
const shadow = <ellipse cx="100" cy="214" rx="70" ry="9" fill="#30243b" opacity=".12" />

export function Envelope() {
  return (
    <svg viewBox="0 0 200 230" className={art} aria-hidden="true">
      {shadow}
      <rect x="52" y="34" width="96" height="120" rx="8" fill="#fffaf5" transform="rotate(-8 100 94)" />
      <rect x="58" y="44" width="90" height="120" rx="8" fill="#fff" transform="rotate(5 103 104)" />
      <path d="M74 74h54M74 90h44M74 106h50" stroke="#d8c9e5" strokeWidth="6" strokeLinecap="round" transform="rotate(5 103 104)" />
      <path d="M30 110h140v84a12 12 0 0 1-12 12H42a12 12 0 0 1-12-12z" fill="#f0a78f" />
      <path d="M30 112l70 52 70-52" fill="none" stroke="#d9846c" strokeWidth="3" />
    </svg>
  )
}

export function Bubbles() {
  return (
    <svg viewBox="0 0 200 230" className={art} aria-hidden="true">
      {shadow}
      <path d="M34 50h96a20 20 0 0 1 20 20v44a20 20 0 0 1-20 20H76l-30 24 4-24H34a20 20 0 0 1-20-20V70a20 20 0 0 1 20-20z" fill="#6d4a8c" />
      <text x="82" y="102" textAnchor="middle" fontSize="30" fill="#fffaf5" fontFamily="Instrument Serif, serif">hello</text>
      <path d="M94 116h74a18 18 0 0 1 18 18v32a18 18 0 0 1-18 18h-8l4 22-28-22H94a18 18 0 0 1-18-18v-32a18 18 0 0 1 18-18z" fill="#fadbce" />
      <text x="131" y="160" textAnchor="middle" fontSize="28" fill="#30243b">नमस्ते</text>
    </svg>
  )
}

export function Calendar() {
  return (
    <svg viewBox="0 0 200 230" className={art} aria-hidden="true">
      {shadow}
      <rect x="36" y="48" width="128" height="156" rx="14" fill="#fffaf5" />
      <path d="M36 62a14 14 0 0 1 14-14h100a14 14 0 0 1 14 14v26H36z" fill="#30243b" />
      <path d="M66 36v26M134 36v26" stroke="#d9b8a6" strokeWidth="8" strokeLinecap="round" />
      {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <circle key={`${r}${c}`} cx={62 + c * 26} cy={114 + r * 28} r="8" fill={(r === 0 && c === 1) || (r === 2 && c === 2) ? '#f0a78f' : '#ebe3f1'} />))}
    </svg>
  )
}

export function Note() {
  return (
    <svg viewBox="0 0 200 230" className={art} aria-hidden="true">
      {shadow}
      <rect x="28" y="70" width="112" height="132" rx="6" fill="#fffaf5" transform="rotate(-6 84 136)" />
      <g transform="rotate(-6 84 136)" fill="none" stroke="#30243b" strokeWidth="4" strokeLinecap="round">
        <path d="M46 100h70M46 122h58M46 144h66M46 166h40" opacity=".35" />
      </g>
      <path d="M118 150h56v34a22 22 0 0 1-22 22h-12a22 22 0 0 1-22-22z" fill="#d8c9e5" />
      <path d="M174 160h6a10 10 0 0 1 0 24h-8" fill="none" stroke="#d8c9e5" strokeWidth="7" />
      <path d="M134 138c-8-12 8-14 0-28M154 138c-8-12 8-14 0-28" fill="none" stroke="#d9b8a6" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

export function Keepsake() {
  return (
    <svg viewBox="0 0 200 230" className={art} aria-hidden="true">
      {shadow}
      <rect x="34" y="112" width="132" height="92" rx="14" fill="#d9b8a6" />
      <rect x="28" y="88" width="144" height="34" rx="10" fill="#49302d" />
      <circle cx="100" cy="150" r="16" fill="#30243b" />
      <path d="M100 156v22" stroke="#30243b" strokeWidth="10" strokeLinecap="round" />
    </svg>
  )
}

export function Stethoscope() {
  return (
    <svg viewBox="0 0 200 230" className={art} aria-hidden="true">
      <g fill="none" strokeLinecap="round">
        <path d="M58 46C34 90 48 146 90 146S146 92 128 46" stroke="#f0a78f" strokeWidth="11" />
        <path d="M90 146c-4 46 20 70 52 58s32-42 22-52" stroke="#f0a78f" strokeWidth="11" />
        <path d="M58 46c6-16 16-22 26-18M128 46c-6-16-16-22-26-18" stroke="#6d4a8c" strokeWidth="7" />
      </g>
      <circle cx="86" cy="28" r="8" fill="#30243b" /><circle cx="100" cy="28" r="8" fill="#30243b" />
      <circle cx="164" cy="144" r="28" fill="#30243b" />
      <circle cx="164" cy="144" r="18" fill="#d8c9e5" />
      <circle cx="164" cy="144" r="7" fill="#fffaf5" />
    </svg>
  )
}
