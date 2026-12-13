/** Original decorative drawings. All are hidden from assistive technology. */
import { motion } from 'framer-motion'

export function Sprig({ className = '', leaf = 'var(--color-moss)', stem = 'currentColor' }: { className?: string; leaf?: string; stem?: string }) {
  const leaves = [
    [100, 250, -52, 1], [103, 218, 46, 0.95], [99, 186, -48, 0.9], [104, 152, 50, 0.85],
    [102, 118, -42, 0.75], [108, 86, 40, 0.65], [110, 56, -30, 0.55], [116, 32, 18, 0.5],
  ]
  return (
    <svg viewBox="0 0 200 320" className={className} aria-hidden="true" fill="none">
      <path d="M92 318C104 260 96 200 101 150S106 70 122 22" stroke={stem} strokeWidth="1.2" strokeLinecap="round" />
      {leaves.map(([x, y, r, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
          <path d="M0 0C-16-18-18-48 0-68 18-48 16-18 0 0Z" fill={leaf} />
          <path d="M0 0V-56" stroke={stem} strokeWidth="0.8" opacity="0.6" />
        </g>
      ))}
    </svg>
  )
}

export function Bloom({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="-60 -60 120 120" className={className} aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d="M0 -8C-13-22-11-46 0-56 11-46 13-22 0-8Z" fill="currentColor" transform={`rotate(${i * 40})`} />
      ))}
      <circle r="6" fill="currentColor" />
    </svg>
  )
}

/** A soft, hand-cut shape. */
export function Blob({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden="true" preserveAspectRatio="none">
      <path fill="currentColor" d="M214 14c78 6 156 56 172 132 15 72-28 108-52 162-27 62-86 88-160 76C96 372 30 332 16 256 3 184 42 148 70 96 101 39 145 9 214 14Z" />
    </svg>
  )
}

/** A loose pen circle that draws itself once. */
export function Scribble({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 50" className={className} aria-hidden="true" preserveAspectRatio="none" fill="none">
      <motion.path
        d="M28 7C62-1 112 5 115 22c3 18-38 25-68 23C20 43 3 35 6 23 9 10 40 5 82 8"
        stroke="currentColor" strokeWidth="2" strokeLinecap="round"
        initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.1, delay: 0.5 }}
      />
    </svg>
  )
}
