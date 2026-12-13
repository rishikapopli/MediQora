import { CartesianGrid, Line, LineChart, ReferenceArea, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { REPORTS, rangeText, type LabResult } from '../../data/sample'

export default function TrendChart({ r, height = 240 }: { r: LabResult; height?: number }) {
  const data = r.values.map((value, i) => ({ date: REPORTS[i].short, value, lab: REPORTS[i].lab }))
  const floor = Math.min(...r.values, r.low ?? Infinity)
  const ceil = Math.max(...r.values, r.high ?? -Infinity)
  const pad = (ceil - floor) * 0.18
  const domain: [number, number] = [Math.max(0, Math.floor(floor - pad)), Math.ceil(ceil + pad)]
  const tick = { fill: '#5d6b60', fontSize: 11, fontFamily: 'IBM Plex Mono' }
  return (
    <figure aria-label={`${r.name} trend. ${data.map((d) => `${d.date}: ${d.value}`).join(', ')}. Printed range ${rangeText(r)} ${r.unit}.`}>
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 10, right: 14, bottom: 0, left: -18 }}>
          <CartesianGrid stroke="#e8e2d2" vertical={false} />
          <ReferenceArea y1={r.low ?? domain[0]} y2={r.high ?? domain[1]} fill="#dfe6d6" fillOpacity={0.75} />
          <XAxis dataKey="date" tick={tick} tickLine={false} axisLine={{ stroke: '#d6cfbc' }} padding={{ left: 16, right: 16 }} />
          <YAxis domain={domain} tick={tick} tickLine={false} axisLine={false} />
          <Tooltip
            formatter={(v) => [`${v} ${r.unit}`, r.name]}
            labelFormatter={(label, items) => `${label} · ${items[0]?.payload?.lab ?? ''}`}
            contentStyle={{ background: '#fcfaf4', border: '1px solid #d6cfbc', borderRadius: 10, fontSize: 12 }}
          />
          <Line dataKey="value" stroke="#132e23" strokeWidth={2} dot={{ r: 4, fill: '#fcfaf4', strokeWidth: 2 }} activeDot={{ r: 6 }} animationDuration={900} />
        </LineChart>
      </ResponsiveContainer>
      <figcaption className="mt-2 flex items-center gap-2 text-xs text-moss">
        <span className="h-2.5 w-4 rounded-sm bg-mist" /> Shaded: range printed on the latest report ({rangeText(r)} {r.unit})
      </figcaption>
    </figure>
  )
}
