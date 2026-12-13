/** An anatomy-collection wall chart. The organ under discussion lights up. */
export type Organ = 'thyroid' | 'heart' | 'liver' | 'kidneys'

const ORGANS: Record<Organ, string> = {
  thyroid: 'M200 130c-7-10-18-8-16 4s14 10 16 0c2 10 14 12 16 0s-9-14-16-4z',
  heart: 'M202 214c10-16 38-8 30 16-6 18-24 30-34 36-12-12-24-30-16-44 4-9 14-12 20-8zM198 218v-22M212 216c0-14 8-18 16-16',
  liver: 'M134 280c30-14 80-12 96 2-6 28-40 26-56 36-18 12-36 26-40 6z',
  kidneys: 'M164 334c-16-8-24 12-22 28s18 24 24 8c3-9-8-10-7-18s12-13 5-18zM236 334c16-8 24 12 22 28s-18 24-24 8c-3-9 8-10 7-18s-12-13-5-18z',
}

export function BodyChart({ on, onPick }: { on: Organ; onPick: (o: Organ) => void }) {
  return (
    <figure className="mx-auto w-full max-w-72 border border-plum/30 bg-oat p-4">
      <svg viewBox="40 20 320 450" className="w-full" fill="none" stroke="#30243b" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={`Body chart with the ${on} highlighted`}>
        <path d="M172 96c-14-12-18-62 28-62s42 50 28 62c-3 4-4 14-4 24 0 14 18 18 46 26 34 10 42 36 48 82l22 150c3 18-22 22-27 5l-30-130-9 77c-4 38 10 66 14 110M176 120c0 14-18 18-46 26-34 10-42 36-48 82L60 378c-3 18 22 22 27 5l30-130 9 77c4 38-10 66-14 110M176 120c0-10-1-20-4-24" />
        <path d="M188 160c-30-6-52 30-52 100 14 10 40 0 52-14zM212 160c30-6 52 30 52 100-14 10-40 0-52-14zM200 142v40l-14 16m14-16 14 16" opacity=".35" />
        {(Object.keys(ORGANS) as Organ[]).map((o) => (
          <path key={o} d={ORGANS[o]} onClick={() => onPick(o)} className="cursor-pointer transition-[fill,stroke] duration-500" fill={o === on ? '#f0a78f' : '#f7f0e8'} stroke={o === on ? '#a14529' : '#30243b'} strokeWidth={o === on ? 3 : 1.8} />
        ))}
      </svg>
      <figcaption className="mt-2 text-center text-xs text-muted">Plate I · General diagram, not an image of you</figcaption>
    </figure>
  )
}
