/* Original artwork: someone at home, reading their own report on a tablet. Drawn in the brand colours. */

const SKIN = '#dd9c79'
const SHADE = '#c5805f'
const HAIR = '#2b1d31'

export function Reader({ viewBox = '0 0 800 740', className = '', label }: { viewBox?: string; className?: string; label?: string }) {
  return (
    <svg viewBox={viewBox} className={className} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {/* the soft shape behind her, and a low terracotta sun */}
      <path d="M152 206C208 66 404 18 566 82c150 60 214 204 170 356-30 106 56 172-56 236-120 68-434 68-546-4C24 602 116 478 104 368 94 280 122 280 152 206Z" fill="#d8c9e5" />
      <path d="M190 232c60-120 214-160 340-108 110 46 166 150 136 262" fill="none" stroke="#fffaf5" strokeOpacity=".7" strokeWidth="2" />
      <circle className="sun" cx="566" cy="172" r="74" fill="#f0a78f" />
      <ellipse cx="425" cy="700" rx="340" ry="22" fill="#30243b" opacity=".12" />

      {/* armchair */}
      <path d="M222 620V388c0-106 84-150 204-150s204 44 204 150v232Z" fill="#8c72a3" />
      <path d="M248 600V394c0-84 70-128 178-128s178 44 178 128v206" fill="none" stroke="#a78fbc" strokeWidth="3" />
      <rect x="208" y="560" width="438" height="96" rx="42" fill="#6f5384" />
      <path d="M160 512c0-30 22-50 52-50s50 20 50 50v150H180c-12 0-20-8-20-20Z" fill="#7d6293" />
      <path d="M590 512c0-30 20-50 50-50s52 20 52 50v130c0 12-8 20-20 20h-82Z" fill="#7d6293" />
      <path d="M196 662l-8 36M654 662l8 36" stroke="#30243b" strokeWidth="11" strokeLinecap="round" />
      <rect x="248" y="452" width="96" height="112" rx="34" fill="#f3e9d9" transform="rotate(-12 296 508)" />

      {/* hair behind */}
      <path d="M360 208c-12-70 34-108 90-104 58 6 82 52 76 122-4 46 26 84 22 122-4 30-36 36-56 18-16-18-18-40-20-58l-84-10c-18-20-26-54-28-90Z" fill={HAIR} />

      {/* neck and kurta */}
      <path d="M408 262l-4 66c14 22 48 22 62-2l-6-68Z" fill={SHADE} />
      <path d="M326 590c-4-122 6-236 80-268 18 30 44 30 62-2 80 26 104 146 98 270Z" fill="#d9715a" />
      <path d="M406 322c16 32 46 32 62-2" fill="none" stroke="#fffaf5" strokeWidth="6" strokeLinecap="round" />
      <path d="M437 348v70" stroke="#fffaf5" strokeOpacity=".55" strokeWidth="2.5" strokeDasharray="2 9" strokeLinecap="round" />

      {/* dupatta over one shoulder */}
      <path d="M390 330c-28 14-44 46-48 94l-20 172 52 6 14-150c4-48 12-82 30-108Z" fill="#f7ecdd" />
      <path d="M380 350c-22 40-26 110-40 240M392 346c-18 40-22 100-32 246" fill="none" stroke="#f0a78f" strokeWidth="2.5" />

      {/* face, looking down at the screen */}
      <path d="M380 188c2-44 28-64 62-62 36 2 54 34 50 80-4 44-28 80-58 78-32-2-56-46-54-96Z" fill={SKIN} />
      <ellipse cx="381" cy="217" rx="9" ry="14" fill={SKIN} />
      <circle cx="380" cy="237" r="6" fill="#e2b489" />
      <circle cx="380" cy="249" r="3.5" fill="#e2b489" />
      <ellipse cx="404" cy="237" rx="13" ry="7" fill="#e8806a" opacity=".38" />
      <ellipse cx="468" cy="240" rx="13" ry="7" fill="#e8806a" opacity=".38" />
      <path d="M400 200q12-8 25-2M450 199q13-6 24 3" fill="none" stroke={HAIR} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M403 216q11 9 22 1M451 218q11 8 21-1" fill="none" stroke={HAIR} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M440 222c2 12 2 20-6 26 4 4 9 4 13 2" fill="none" stroke={SHADE} strokeWidth="3" strokeLinecap="round" />
      <path d="M420 261q17 14 35 0-18 5-35 0Z" fill="#a14529" stroke="#a14529" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="438" cy="191" r="3.5" fill="#a14529" />

      {/* hair in front, with a side parting */}
      <path d="M376 222c-18-70 16-116 68-116 56 0 80 46 62 120-6-28-12-46-26-62-16-14-30-28-34-42-14 30-40 46-58 54-6 14-8 28-12 46Z" fill={HAIR} />
      <path d="M498 182c26 52 0 96 30 140 16 26 2 56-26 54 14-26-18-46-20-84-2-24 16-50 16-110Z" fill={HAIR} />
      <path d="M448 124c-10 24-30 40-52 52" fill="none" stroke="#5a466b" strokeWidth="2.5" strokeLinecap="round" />

      {/* folded legs */}
      <path d="M244 628c-8-48 62-80 118-76 30 2 52 14 76 14s46-12 78-14c62-4 134 30 122 80-10 40-88 40-200 24-108 18-184 14-194-28Z" fill="#3d2e4a" />
      <path d="M300 640c44-30 96-38 156-22M578 640c-40-32-92-40-144-22" fill="none" stroke="#6b5480" strokeWidth="3" strokeLinecap="round" />
      <path d="M362 660c8-18 42-20 62-4 8 8-2 16-16 16-22 0-48 0-46-12ZM520 660c-8-18-42-20-62-4-8 8 2 16 16 16 22 0 48 0 46-12Z" fill={SHADE} />

      {/* sleeves */}
      <path d="M372 350c-44 30-70 94-64 140 4 30 42 38 92 12l-10-34c-24 8-38 6-38-6 0-32 14-58 36-80Z" fill="#c65f48" />
      <path d="M506 348c44 30 72 94 68 142-2 30-40 38-90 14l8-34c24 8 40 6 40-6 0-32-16-58-40-82Z" fill="#c65f48" />

      {/* tablet, turned towards her */}
      <g transform="rotate(-6 440 478)">
        <rect x="360" y="420" width="164" height="118" rx="14" fill="#30243b" />
        <rect x="360" y="420" width="164" height="118" rx="14" fill="none" stroke="#6b5480" strokeWidth="3" />
        <circle cx="442" cy="479" r="9" fill="#f0a78f" />
      </g>
      {/* hands holding it */}
      <g fill={SKIN}>
        <path d="M356 478c14-6 28-2 36 8l14 20c4 10-6 16-14 9l-10-10c4 10 8 22-2 24-6 2-10-4-14-12-8 4-20 0-22-12-2-10 2-22 12-27Z" />
        <path d="M526 464c-14-6-28-2-36 8l-14 20c-4 10 6 16 14 9l10-10c-4 10-8 22 2 24 6 2 10-4 14-12 8 4 20 0 22-12 2-10-2-22-12-27Z" />
      </g>

      {/* chai, within reach */}
      <ellipse cx="112" cy="606" rx="66" ry="11" fill="#30243b" />
      <path d="M112 610v84M82 698h60" stroke="#30243b" strokeWidth="8" strokeLinecap="round" />
      <path d="M92 552h42l-6 50H98Z" fill="#fffaf5" opacity=".65" />
      <path d="M95 568h36l-4 32h-28Z" fill="#c98a5e" />
      <path className="steam" d="M106 538c-10-12 10-18 0-32M122 540c-8-10 8-16 0-28" fill="none" stroke="#8c72a3" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}
