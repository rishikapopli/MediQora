/* The design lab: a gallery of six complete website concepts, kept apart from the real app.
   Nothing here talks to the backend or changes the production pages. */
import { lazy, Suspense, useEffect, type ReactNode } from 'react'
import { CONCEPTS, open, type ConceptId } from './shared'

const PAGES: Record<ConceptId, React.LazyExoticComponent<() => ReactNode>> = {
  observatory: lazy(() => import('./Observatory')),
  journal: lazy(() => import('./Journal')),
  museum: lazy(() => import('./Museum')),
  atlas: lazy(() => import('./Atlas')),
  atelier: lazy(() => import('./Atelier')),
  cinematic: lazy(() => import('./Cinematic')),
}
const serif = { fontFamily: '"Instrument Serif", Georgia, serif' }

/* Each preview is drawn in the concept's own palette and composition, so the card shows what the page is like. */
const Preview: Record<ConceptId, ReactNode> = {
  observatory: (
    <svg viewBox="0 0 300 190" className="h-full w-full" aria-hidden>
      <rect width="300" height="190" fill="#1d1226" /><circle cx="210" cy="95" r="90" fill="#3a2250" opacity=".5" />
      {[28, 52, 76].map((r) => <circle key={r} cx="150" cy="95" r={r} fill="none" stroke="#b9a6e0" strokeOpacity=".5" strokeDasharray="2 5" />)}
      <circle cx="150" cy="95" r="14" fill="#1d1226" stroke="#f6efe4" /><circle cx="196" cy="62" r="7" fill="#e8836b" /><circle cx="108" cy="140" r="5" fill="#f6efe4" fillOpacity=".5" /><circle cx="82" cy="70" r="5" fill="#f6efe4" fillOpacity=".5" />
      <rect x="205" y="110" width="70" height="46" rx="8" fill="#fff" fillOpacity=".1" stroke="#fff" strokeOpacity=".3" /><text x="24" y="40" fill="#f6efe4" fontSize="19" style={serif}>More than a number.</text>
    </svg>
  ),
  journal: (
    <svg viewBox="0 0 300 190" className="h-full w-full" aria-hidden>
      <rect width="300" height="190" fill="#efe3d0" /><rect x="30" y="34" width="240" height="130" rx="6" fill="#6c4a58" /><rect x="36" y="40" width="114" height="118" fill="#fbf5e8" /><rect x="150" y="40" width="114" height="118" fill="#fbf5e8" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x="46" y={52 + i * 16} width="90" height="3" fill="#2a1b33" opacity=".35" />)}<rect x="46" y="84" width="40" height="8" fill="#f6d56b" opacity=".9" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x="160" y={52 + i * 12} width={i === 3 ? 50 : 90} height="3" fill="#2a1b33" opacity=".5" />)}<rect x="226" y="120" width="34" height="30" fill="#f0d3d0" transform="rotate(5 243 135)" />
      {['#f0d3d0', '#b9a8cf', '#e7d2a8'].map((c, i) => <rect key={c} x={40 + i * 34} y="22" width="30" height="14" rx="3" fill={c} />)}
    </svg>
  ),
  museum: (
    <svg viewBox="0 0 300 190" className="h-full w-full" aria-hidden>
      <rect width="300" height="190" fill="#f4f0ea" /><polygon points="120,0 180,0 230,170 70,170" fill="#fff" opacity=".9" /><rect x="118" y="86" width="64" height="60" fill="#fff" stroke="#d8d0c4" transform="rotate(-3 150 116)" />
      <rect x="104" y="150" width="92" height="14" fill="#d8d0c4" /><text x="16" y="34" fill="#2d1b2e" fontSize="20" style={{ fontFamily: 'Didot, Georgia, serif' }}>Every result</text><text x="16" y="56" fill="#b4573f" fontSize="20" fontStyle="italic" style={{ fontFamily: 'Didot, Georgia, serif' }}>has a story.</text>
      <text x="214" y="30" fill="#2d1b2e" fontSize="8" letterSpacing="1">01 02 03 04</text>
    </svg>
  ),
  atlas: (
    <svg viewBox="0 0 300 190" className="h-full w-full" aria-hidden>
      <rect width="300" height="190" fill="#e9e4cf" />
      {[18, 32, 46, 60].map((r, i) => <ellipse key={r} cx="95" cy="70" rx={r * 1.4} ry={r} fill="none" stroke={i === 2 ? '#c3611f' : '#2f3a2c'} strokeOpacity={i === 2 ? 0.7 : 0.35} />)}
      {[16, 30, 44].map((r) => <ellipse key={r} cx="215" cy="125" rx={r * 1.4} ry={r} fill="none" stroke="#2f3a2c" strokeOpacity=".35" />)}
      <path d="M95 70 Q150 70 215 125" fill="none" stroke="#c3611f" strokeWidth="2" strokeDasharray="4 4" /><circle cx="95" cy="70" r="5" fill="#2f3a2c" /><circle cx="215" cy="125" r="5" fill="#c3611f" />
      <rect x="178" y="16" width="100" height="40" fill="#f7f2e0" stroke="#2f3a2c" strokeWidth="1.5" /><text x="186" y="40" fontSize="9" fill="#2f3a2c" fontFamily="monospace">19.07°N 72.87°E</text>
    </svg>
  ),
  atelier: (
    <svg viewBox="0 0 300 190" className="h-full w-full" aria-hidden>
      <rect width="300" height="190" fill="#fbf3e8" /><circle cx="250" cy="150" r="46" fill="#cdbfe6" opacity=".7" /><circle cx="40" cy="30" r="30" fill="#f4cdb6" opacity=".8" />
      <text x="10" y="64" fill="#2a1736" fontSize="44" style={serif}>Complexity,</text><text x="86" y="104" fill="#a8854a" fontSize="40" fontStyle="italic" style={serif}>made</text><text x="146" y="144" fill="#2a1736" fontSize="44" style={serif}>human.</text>
      <rect x="22" y="120" width="44" height="26" rx="6" fill="#fff" fillOpacity=".7" transform="rotate(-14 44 133)" /><rect x="80" y="150" width="36" height="22" rx="6" fill="#f4cdb6" transform="rotate(10 98 161)" />
    </svg>
  ),
  cinematic: (
    <svg viewBox="0 0 300 190" className="h-full w-full" aria-hidden>
      <defs><linearGradient id="gcin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#241420" /><stop offset="1" stopColor="#8a5766" /></linearGradient></defs>
      <rect width="300" height="190" fill="url(#gcin)" /><circle cx="70" cy="50" r="40" fill="#b9a5cf" opacity=".45" /><circle cx="240" cy="40" r="50" fill="#c98f98" opacity=".5" /><circle cx="200" cy="120" r="28" fill="#e9c9a8" opacity=".4" />
      <rect x="0" y="0" width="300" height="14" fill="#000" /><rect x="0" y="176" width="300" height="14" fill="#000" />
      <text x="20" y="120" fill="#f3ead9" fontSize="22" style={serif}>A clearer way to</text><text x="20" y="146" fill="#e8a2ae" fontSize="22" fontStyle="italic" style={serif}>understand.</text>
    </svg>
  ),
}

function Gallery() {
  return (
    <div className="min-h-screen px-5 py-12 sm:px-10" style={{ background: 'linear-gradient(180deg,#f7f1ea,#ece3da)', color: '#2a1b33', fontFamily: '"DM Sans Variable", system-ui, sans-serif' }}>
      <header className="mx-auto flex max-w-7xl items-center justify-between">
        <span className="text-3xl" style={serif}>MediQora <span className="text-sm tracking-[0.2em] uppercase opacity-60">design lab</span></span>
        <a href="#top" className="min-h-10 rounded-full border border-[#2a1b33]/40 px-5 py-2 text-sm hover:bg-[#2a1b33] hover:text-white">← Original site</a>
      </header>
      <main id="main" className="mx-auto max-w-7xl">
        <h1 className="mt-14 max-w-4xl text-[clamp(3rem,7vw,6.4rem)] leading-[0.95] tracking-[-0.02em]" style={serif}>Six ways MediQora could <em>look and feel.</em></h1>
        <p className="mt-5 max-w-2xl text-lg opacity-80">Each is a complete website with its own navigation, sections and interactions. They use the same invented sample report, and none of them changes the real app. Pick one to explore, and come back here any time.</p>
        <ul className="mt-12 grid gap-7 sm:grid-cols-2 xl:grid-cols-3">
          {CONCEPTS.map((c) => (
            <li key={c.id}>
              <article className="group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-[0_24px_40px_-26px_rgba(42,27,51,.55)] transition-transform hover:-translate-y-1">
                <button onClick={() => open(c.id)} tabIndex={-1} aria-hidden className="block aspect-[300/190] w-full overflow-hidden text-left">{Preview[c.id]}</button>
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-xs font-semibold tracking-[0.25em]" style={{ color: c.accent }}>CONCEPT {c.n}</p>
                  <h2 className="mt-1 text-3xl leading-tight" style={serif}>{c.name}</h2>
                  <p className="mt-2 flex-1 text-[15px] opacity-80">{c.blurb}</p>
                  <button onClick={() => open(c.id)} className="mt-5 min-h-11 self-start rounded-full px-6 text-sm font-semibold text-white" style={{ background: c.accent === '#c9a96a' ? '#2a1736' : c.accent }}>Explore concept →</button>
                </div>
              </article>
            </li>
          ))}
        </ul>
        <p className="mt-12 text-sm opacity-70">Illustrative sample data for an invented person. Not medical advice. Fonts are the ones already on your computer, so details may differ on other devices.</p>
      </main>
    </div>
  )
}

export default function DesignLab({ hash }: { hash: string }) {
  const id = hash.split('/')[2] as ConceptId | undefined
  const known = CONCEPTS.find((c) => c.id === id)
  useEffect(() => { document.title = known ? `${known.name} · MediQora design lab` : 'Design lab · MediQora' }, [known])
  if (!known) return <Gallery />
  const Page = PAGES[known.id]
  return <Suspense fallback={<p role="status" className="p-10 text-center">Loading the concept…</p>}><Page /></Suspense>
}
