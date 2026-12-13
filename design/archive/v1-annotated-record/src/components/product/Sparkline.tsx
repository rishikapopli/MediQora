import type { LabResult } from '../../data/sample'

export function Sparkline({ r, className = 'h-10 w-28' }: { r: LabResult; className?: string }) {
  const all = [...r.values, r.low ?? Math.min(...r.values), r.high ?? Math.max(...r.values)]
  const min = Math.min(...all)
  const max = Math.max(...all)
  const x = (i: number) => 4 + (i * 92) / (r.values.length - 1)
  const y = (v: number) => 36 - ((v - min) / (max - min || 1)) * 32
  const top = y(r.high ?? max)
  const bottom = y(r.low ?? min)
  const d = r.values.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join(' ')
  return (
    <svg viewBox="0 0 100 40" className={className} preserveAspectRatio="none" role="img" aria-label={`${r.name} over time: ${r.values.join(', ')}`}>
      <rect x="0" y={top} width="100" height={Math.max(bottom - top, 1)} fill="var(--color-mist)" />
      <path d={d} fill="none" stroke="var(--color-ink)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
      {/* A zero-length stroke stays round however the box is stretched. */}
      <path d={`M${x(r.values.length - 1)} ${y(r.values[r.values.length - 1])}h0`} stroke="var(--color-ochre)" strokeWidth="6" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}
