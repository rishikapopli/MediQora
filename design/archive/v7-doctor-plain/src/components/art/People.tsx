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

/** A friendly doctor, holding your report. */
export function Doctor({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 300 380" className={className} aria-hidden="true">
      {/* hair behind */}
      <path d="M92 132c-8-72 26-100 60-100s68 28 60 100c-3 30-8 46-12 58h-96c-4-12-9-28-12-58z" fill="#2a1c2e" />
      {/* coat */}
      <path d="M38 380c2-104 30-162 82-176l32-8 32 8c52 14 80 72 82 176z" fill="#fffaf5" />
      <path d="M126 202l26 92 26-92-26-8z" fill="#6d4a8c" />
      <path d="M124 201l-22 28 30 20-14 16 34 62M180 201l22 28-30 20 14 16-34 62" stroke="#d9b8a6" strokeWidth="3" fill="none" strokeLinejoin="round" />
      <path d="M152 328v52" stroke="#d9b8a6" strokeWidth="3" />
      {/* neck and face */}
      <path d="M134 168h36v32c-10 14-26 14-36 0z" fill="#b97f64" />
      <ellipse cx="152" cy="122" rx="48" ry="58" fill="#d29a7d" />
      <path d="M103 112c26 2 62-14 76-40 6 20 16 30 23 36 0-40-22-62-52-62s-48 24-47 66z" fill="#2a1c2e" />
      <circle cx="104" cy="130" r="8" fill="#d29a7d" /><circle cx="200" cy="130" r="8" fill="#d29a7d" />
      <circle cx="104" cy="142" r="3.5" fill="#f0a78f" /><circle cx="200" cy="142" r="3.5" fill="#f0a78f" />
      <g fill="none" stroke="#30243b" strokeWidth="2.6" strokeLinecap="round">
        <circle cx="132" cy="124" r="15" /><circle cx="173" cy="124" r="15" /><path d="M147 121q5-4 11 0" />
        <path d="M123 103q9-6 18-2M165 101q9-4 18 2" />
        <path d="M137 153q15 14 31-1" />
      </g>
      <circle cx="132" cy="125" r="3" fill="#2a1c2e" /><circle cx="173" cy="125" r="3" fill="#2a1c2e" />
      <ellipse cx="119" cy="145" rx="9" ry="5" fill="#f0a78f" opacity=".6" /><ellipse cx="186" cy="145" rx="9" ry="5" fill="#f0a78f" opacity=".6" />
      {/* stethoscope round the neck */}
      <path d="M121 196c-18 40-18 76 4 96M183 196c16 34 14 60 6 76" stroke="#30243b" strokeWidth="6" fill="none" strokeLinecap="round" />
      <circle cx="131" cy="298" r="13" fill="#d8c9e5" stroke="#30243b" strokeWidth="4" />
      <circle cx="189" cy="278" r="6" fill="#30243b" />
      {/* clipboard and hand */}
      <g transform="rotate(-7 214 316)">
        <rect x="170" y="262" width="94" height="118" rx="9" fill="#d9b8a6" />
        <rect x="179" y="276" width="76" height="100" rx="4" fill="#fff" />
        <rect x="200" y="255" width="34" height="16" rx="5" fill="#8d8796" />
        <path d="M190 296h54M190 312h44M190 328h50M190 344h32" stroke="#d8c9e5" strokeWidth="6" strokeLinecap="round" />
      </g>
      <path d="M254 334c18-4 26 8 18 20-6 8-18 10-26 4" fill="#d29a7d" />
    </svg>
  )
}
