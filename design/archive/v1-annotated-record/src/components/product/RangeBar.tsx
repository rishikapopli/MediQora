import { latest, position, rangeText, type LabResult } from '../../data/sample'

/** Where a value sits against the range the lab printed. Never red or green. */
export function RangeBar({ r, value = latest(r) }: { r: LabResult; value?: number }) {
  const lo = r.low ?? 0
  const hi = r.high ?? lo * 3
  const span = hi - lo
  const min = lo - span * 0.5
  const max = hi + span * 0.7
  const at = (v: number) => `${Math.min(100, Math.max(0, ((v - min) / (max - min)) * 100))}%`
  const out = position(r, value) !== 'within'
  return (
    <div role="img" aria-label={`${value} ${r.unit}, printed range ${rangeText(r)}`} className="relative h-3">
      <div className="absolute inset-x-0 top-1/2 h-px bg-rule" />
      <div
        className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-sage/60"
        style={{ left: at(r.low ?? min), right: `calc(100% - ${at(r.high ?? max)})` }}
      />
      <div
        className={`absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-sheet ${out ? 'bg-ochre' : 'bg-ink'}`}
        style={{ left: at(value) }}
      />
    </div>
  )
}
