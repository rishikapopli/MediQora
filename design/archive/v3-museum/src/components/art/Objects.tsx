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

export function Chart() {
  return (
    <svg viewBox="0 0 200 240" className={art} aria-hidden="true">
      <Frame>
        <rect x="36" y="112" width="128" height="52" fill="#c7cfb1" opacity=".55" />
        <g stroke="#e0d3c8">
          <path d="M36 70h128M36 112h128M36 164h128M36 196h128" />
        </g>
        <path d="M46 84C70 88 80 108 100 116S135 140 154 142" fill="none" stroke="#6d4a8c" strokeWidth="3" />
        {[[46, 84], [100, 116], [154, 142]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" fill="#f7f0e8" stroke="#6d4a8c" strokeWidth="2.5" />)}
        <g fontSize="11" fill="#6f6175" textAnchor="middle" fontFamily="DM Sans Variable, sans-serif">
          <text x="46" y="210">Mar</text><text x="100" y="210">Jul</text><text x="154" y="210">Nov</text>
        </g>
        <text x="40" y="60" fontSize="15" fontFamily="Instrument Serif, serif" fill="#30243b">HbA1c, three times</text>
      </Frame>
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
