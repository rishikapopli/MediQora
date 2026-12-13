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
