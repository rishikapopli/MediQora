/** A visitor seen from behind, hands clasped, the way people stand in galleries. */
export function Visitor({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 236" className={className} aria-hidden="true">
      <ellipse cx="50" cy="230" rx="34" ry="5" fill="#000" opacity=".22" />
      <path d="M36 160h11l-1 66H36zM54 160h11v66H55z" fill="#49302d" />
      <path d="M33 224h14v6H33zM54 224h15v6H54z" fill="#241a2d" />
      <path d="M50 58c-18 0-27 10-28 28l-5 92c11 6 55 6 66 0l-5-92c-1-18-10-28-28-28z" fill="#f0a78f" />
      <path d="M50 66v114" stroke="#d9846c" strokeWidth="1.5" />
      <path d="M24 82c-6 26-2 46 20 52M76 82c6 26 2 46-20 52" stroke="#d9846c" strokeWidth="9" fill="none" strokeLinecap="round" />
      <ellipse cx="50" cy="134" rx="9" ry="6" fill="#c98f73" />
      <rect x="44" y="46" width="12" height="16" fill="#c98f73" />
      <circle cx="50" cy="34" r="20" fill="#241a2d" />
      <circle cx="50" cy="12" r="10" fill="#241a2d" />
      <path d="M43 19q7 5 14 0" stroke="#d8c9e5" strokeWidth="2.5" fill="none" />
    </svg>
  )
}

/** The doctor you are preparing to see. */
export function Doctor({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 260" className={className} aria-hidden="true">
      <path d="M26 260c2-70 30-108 84-108s82 38 84 108z" fill="#fffaf5" />
      <path d="M86 156l24 56 24-56z" fill="#6d4a8c" />
      <path d="M86 154l-16 20 26 14-10 14 24 30M134 154l16 20-26 14 10 14-24 30" stroke="#d9b8a6" strokeWidth="2" fill="none" />
      <rect x="98" y="128" width="24" height="34" rx="10" fill="#b97f64" />
      <path d="M58 92c-6-56 24-70 52-70s58 14 52 70c-3 24-6 34-8 40H66c-2-6-5-16-8-40z" fill="#241a2d" />
      <ellipse cx="110" cy="94" rx="38" ry="46" fill="#c98f73" />
      <path d="M72 80c22 2 46-10 56-28 6 16 14 24 20 27-2-30-18-45-38-45s-38 14-38 46z" fill="#241a2d" />
      <g fill="none" stroke="#30243b" strokeWidth="2.2">
        <circle cx="95" cy="94" r="12" /><circle cx="127" cy="94" r="12" /><path d="M107 92q4-3 8 0" />
        <path d="M99 119q12 8 23-1" strokeLinecap="round" />
      </g>
      <circle cx="95" cy="95" r="2.4" fill="#241a2d" /><circle cx="127" cy="95" r="2.4" fill="#241a2d" />
      <path d="M84 160c-12 34-8 64 8 70M136 160c8 26 8 42 2 54" stroke="#30243b" strokeWidth="5" fill="none" strokeLinecap="round" />
      <circle cx="94" cy="233" r="9" fill="#d8c9e5" stroke="#30243b" strokeWidth="3" />
      <path d="M130 212h18" stroke="#30243b" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}
