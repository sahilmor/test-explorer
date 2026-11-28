// Score percentage over time, oldest on the left. Static SVG, no animation.
export default function TrendChart({ points }: { points: { label: string; value: number }[] }) {
  const W = 640, H = 220, L = 36, R = 16, T = 16, B = 32
  const x = (i: number) => L + (points.length === 1 ? (W - L - R) / 2 : (i * (W - L - R)) / (points.length - 1))
  const y = (v: number) => T + ((100 - Math.max(0, Math.min(100, v))) / 100) * (H - T - B)
  const line = points.map((p, i) => `${x(i)},${y(p.value)}`).join(' ')
  const last = points.at(-1)!

  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Score trend across ${points.length} tests, latest ${Math.round(last.value)}%`}>
        {[0, 25, 50, 75, 100].map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeDasharray={v === 0 ? undefined : '3 5'} />
            <text x={L - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="var(--ink-3)">{v}%</text>
          </g>
        ))}
        <polyline points={line} fill="none" stroke="var(--brand)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={x(i)} cy={y(p.value)} r={i === points.length - 1 ? 6 : 4} fill={i === points.length - 1 ? 'var(--marigold)' : 'var(--surface)'} stroke="var(--brand)" strokeWidth="2" />
            {(points.length <= 8 || i === 0 || i === points.length - 1) && (
              <text x={x(i)} y={H - 10} textAnchor={points.length > 1 && i === 0 ? 'start' : points.length > 1 && i === points.length - 1 ? 'end' : 'middle'} fontSize="11" fill="var(--ink-3)">{p.label}</text>
            )}
          </g>
        ))}
        <text x={x(points.length - 1)} y={y(last.value) - 12} textAnchor={points.length > 1 ? 'end' : 'middle'} fontSize="12" fontWeight="600" fill="var(--ink)">{Math.round(last.value)}%</text>
      </svg>
    </figure>
  )
}
