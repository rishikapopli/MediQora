/** The four exhibits. Drawn by hand in SVG so they stay sharp and load with the page. */
const art = 'h-full w-full overflow-visible'

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <>
      <path d="M100 -6L46 34M100 -6L154 34" stroke="#d9b8a6" strokeWidth="1" fill="none" />
      <circle cx="100" cy="-6" r="3" fill="#d9b8a6" />
      <rect x="22" y="36" width="168" height="200" fill="#000" opacity=".22" />
      <rect x="14" y="28" width="172" height="204" fill="#d9b8a6" />
      <rect x="20" y="34" width="160" height="192" fill="#b98f7c" />
      <rect x="25" y="39" width="150" height="182" fill="#f7f0e8" />
      {children}
    </>
  )
}

export function Prescription() {
  return (
    <svg viewBox="0 0 200 240" className={art} aria-hidden="true">
      <Frame>
        <rect x="40" y="52" width="120" height="156" fill="#fffdf9" />
        <text x="50" y="80" fontSize="24" fontFamily="Instrument Serif, serif" fill="#30243b">℞</text>
        <path d="M80 72h68M80 80h44" stroke="#c9bcb0" strokeWidth="2" />
        <g stroke="#3d3a78" strokeWidth="1.6" fill="none" strokeLinecap="round">
          <path d="M52 104c6-9 9 7 14-1s6-6 9 1 8-9 12-2 7 3 11-2 9 6 14 0 10-3 16-1" />
          <path d="M54 126c5 5 8-10 13-3s8 6 12-1 9 4 13-1" />
          <path d="M52 172c9-7 11 5 18-1s10 1 17-2 12 4 20 0" />
          <path d="M108 194c8-14 14 6 20-8s8 14 20 2" />
        </g>
        <text x="56" y="152" fontSize="19" fontFamily="Bradley Hand, cursive" fill="#3d3a78">1-0-1 × 30</text>
      </Frame>
    </svg>
  )
}

export function Vial() {
  return (
    <svg viewBox="0 0 200 240" className={art} aria-hidden="true">
      <ellipse cx="100" cy="232" rx="68" ry="9" fill="#000" opacity=".28" />
      <rect x="40" y="218" width="120" height="14" rx="4" fill="#d9b8a6" />
      <g transform="rotate(7 100 140)">
        <rect x="80" y="64" width="40" height="30" rx="5" fill="#f0a78f" />
        <path d="M84 68v22M92 68v22M100 68v22M108 68v22M116 68v22" stroke="#d9846c" strokeWidth="2" />
        <path d="M84 94h32v104a16 16 0 0 1-32 0z" fill="#f7f0e8" opacity=".25" />
        <path d="M84 134h32v64a16 16 0 0 1-32 0z" fill="#8e2f3c" />
        <ellipse cx="100" cy="134" rx="16" ry="3" fill="#b04b55" />
        <rect x="84" y="142" width="32" height="34" fill="#fffaf5" />
        <path d="M89 150h22M89 156h15M89 166v6M93 166v6M95 166v6M100 166v6M103 166v6M108 166v6M110 166v6" stroke="#30243b" strokeWidth="1.4" />
      </g>
      <path d="M46 218V96a54 54 0 0 1 108 0v122" fill="#d8c9e5" fillOpacity=".09" stroke="#d8c9e5" strokeWidth="1.6" />
      <path d="M57 200V100c0-18 9-31 21-38" stroke="#fff" strokeOpacity=".5" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="100" cy="36" r="7" fill="#d8c9e5" fillOpacity=".5" />
    </svg>
  )
}

export function Report() {
  return (
    <svg viewBox="0 0 200 240" className={art} aria-hidden="true">
      <ellipse cx="100" cy="232" rx="66" ry="8" fill="#000" opacity=".28" />
      <rect x="28" y="20" width="144" height="208" rx="8" fill="#d9b8a6" />
      <rect x="38" y="36" width="124" height="182" fill="#fffaf5" />
      <rect x="76" y="8" width="48" height="24" rx="5" fill="#8d8796" />
      <text x="50" y="60" fontSize="15" fontFamily="Instrument Serif, serif" fill="#30243b">Lab report</text>
      <path d="M50 70h100" stroke="#30243b" strokeWidth="2" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i} transform={`translate(0 ${86 + i * 19})`}>
          {i === 2 && <rect x="46" y="-7" width="108" height="14" fill="#fadbce" />}
          <path d={`M50 0h${[42, 30, 48, 36, 44, 28][i]}`} stroke="#6f6175" strokeWidth="3" />
          <path d="M110 0h16M136 0h14" stroke="#c9bcb0" strokeWidth="3" />
        </g>
      ))}
    </svg>
  )
}

/** A teaching model of the torso, as found in an anatomy collection. */
export function Anatomy() {
  return (
    <svg viewBox="0 0 200 240" className={art} aria-hidden="true">
      <ellipse cx="100" cy="232" rx="62" ry="8" fill="#000" opacity=".28" />
      <rect x="52" y="216" width="96" height="16" rx="4" fill="#d9b8a6" />
      <rect x="95" y="200" width="10" height="18" fill="#b98f7c" />
      <path d="M84 14h32v30c0 8 20 10 34 18s16 26 18 46l4 40-16 2-8-42-6 36c-2 18 8 34 8 58H50c0-24 10-40 8-58l-6-36-8 42-16-2 4-40c2-20 4-38 18-46s34-10 34-18z" fill="#f3e9d9" stroke="#d9b8a6" strokeWidth="2" />
      <path d="M95 66c-22-4-36 22-35 66 10 7 27 0 35-10zM105 66c22-4 36 22 35 66-10 7-27 0-35-10z" fill="#d8c9e5" stroke="#6d4a8c" strokeWidth="1.5" />
      <path d="M100 40v44l-9 10m9-10 9 10" stroke="#6d4a8c" strokeWidth="3" fill="none" />
      <path d="M103 100c8-12 28-6 22 13-4 13-17 22-25 27-9-8-18-22-11-33 3-6 10-9 14-7z" fill="#a8323f" />
      <path d="M62 148c22-10 58-9 70 1-4 20-28 19-40 26s-26 19-28 4z" fill="#8a4a3c" />
      <path d="M132 150c16 2 14 30-6 30-12 0-8-10 0-14s2-12 6-16z" fill="#f0a78f" />
      <path d="M74 190c10-9 16 6 26-2s18 9 26 0M78 204c10-8 14 6 24-1s14 7 20 1" stroke="#d9846c" strokeWidth="7" fill="none" strokeLinecap="round" />
    </svg>
  )
}

export function Medicines() {
  return (
    <svg viewBox="0 0 200 240" className={art} aria-hidden="true">
      <ellipse cx="100" cy="232" rx="74" ry="8" fill="#000" opacity=".28" />
      <rect x="36" y="218" width="128" height="14" rx="4" fill="#d9b8a6" />
      <rect x="44" y="96" width="62" height="122" rx="10" fill="#a9622f" />
      <rect x="50" y="78" width="50" height="22" rx="4" fill="#f7f0e8" />
      <rect x="44" y="128" width="62" height="60" fill="#fffaf5" />
      <text x="75" y="156" textAnchor="middle" fontSize="20" fontFamily="Instrument Serif, serif" fill="#30243b">℞</text>
      <path d="M54 168h42M60 176h30" stroke="#6f6175" strokeWidth="2" />
      <g transform="rotate(9 140 150)">
        <rect x="112" y="80" width="54" height="138" rx="9" fill="#c9c6d0" />
        {[0, 1, 2, 3, 4].map((i) => [0, 1].map((j) => <ellipse key={`${i}${j}`} cx={127 + j * 24} cy={98 + i * 26} rx="9" ry="11" fill={i === 1 && j === 1 ? '#8d8796' : '#fffaf5'} />))}
      </g>
    </svg>
  )
}

export function Stethoscope() {
  return (
    <svg viewBox="0 0 200 240" className={art} aria-hidden="true">
      <ellipse cx="100" cy="232" rx="72" ry="9" fill="#000" opacity=".28" />
      <g fill="none" strokeLinecap="round">
        <path d="M62 56C40 96 52 148 92 150S148 100 134 56" stroke="#f0a78f" strokeWidth="9" />
        <path d="M92 150C88 200 112 226 142 214S166 176 156 164" stroke="#f0a78f" strokeWidth="9" />
        <path d="M62 56C68 40 76 36 84 38M134 56C128 40 120 36 112 38" stroke="#d8c9e5" strokeWidth="5" />
      </g>
      <circle cx="86" cy="39" r="6" fill="#f7f0e8" />
      <circle cx="110" cy="39" r="6" fill="#f7f0e8" />
      <circle cx="154" cy="154" r="24" fill="#d8c9e5" />
      <circle cx="154" cy="154" r="16" fill="#f7f0e8" />
      <circle cx="154" cy="154" r="6" fill="#6d4a8c" />
      <rect x="40" y="220" width="130" height="12" rx="4" fill="#d9b8a6" />
    </svg>
  )
}
