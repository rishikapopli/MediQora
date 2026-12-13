import { BLOOM_AT, FULL_BOX, MARK_BOX, MONOGRAM, WORDMARK, WORDMARK_BOX } from './logoPaths'

const LEFT = 'M0 6C-18 -22 -40 -42 -35 -62C-29 -80 -10 -88 0 -106Z'
const RIGHT = 'M0 6C18 -22 40 -42 35 -62C29 -80 10 -88 0 -106Z'

/** The folded four-petal flower. Petal colours follow the background (see .on-dark). */
function Petals() {
  return [0, 90, 180, 270].map((angle) => (
    <g key={angle} transform={`rotate(${angle}) translate(0 -5)`}>
      <path d={LEFT} fill={angle === 0 ? 'var(--color-coral-deep)' : 'var(--petal-dark)'} />
      <path d={RIGHT} fill={angle === 0 ? 'var(--color-coral)' : 'var(--petal-light)'} />
    </g>
  ))
}

/** The MQ monogram with its sprig and flower. */
export function Mark({ className = 'h-11 w-auto' }: { className?: string }) {
  return (
    <svg viewBox={MARK_BOX} className={className} aria-hidden="true">
      <path d={MONOGRAM} fill="currentColor" fillRule="evenodd" />
      <g transform={BLOOM_AT}>
        <Petals />
      </g>
    </svg>
  )
}

/** Compact lockup for narrow places such as the header. */
export function Logo() {
  return (
    <span className="inline-flex items-center gap-2 sm:gap-2.5">
      <Mark className="h-9 w-auto sm:h-11" />
      <svg viewBox={WORDMARK_BOX} className="hidden h-[1.3rem] w-auto min-[360px]:block sm:h-[1.6rem]" role="img" aria-label="MediQora">
        <path d={WORDMARK} fill="currentColor" fillRule="evenodd" />
      </svg>
    </span>
  )
}

/** The full logo: monogram, sprig, flower and name. */
export function FullLogo({ className = 'h-44 w-auto' }: { className?: string }) {
  return (
    <svg viewBox={FULL_BOX} className={className} role="img" aria-label="MediQora">
      <path d={MONOGRAM} fill="currentColor" fillRule="evenodd" />
      <path d={WORDMARK} fill="currentColor" fillRule="evenodd" />
      <g transform={BLOOM_AT}>
        <Petals />
      </g>
    </svg>
  )
}
