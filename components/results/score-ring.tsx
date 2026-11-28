// Circular score meter. Negative scores show an empty ring.
export default function ScoreRing({ score, max, size = 168 }: { score: number; max: number; size?: number }) {
  const r = 70
  const c = 2 * Math.PI * r
  const share = max > 0 ? Math.min(1, Math.max(0, score / max)) : 0
  return (
    <figure className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 168 168" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="84" cy="84" r={r} fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="12" />
        <circle cx="84" cy="84" r={r} fill="none" stroke="var(--marigold)" strokeWidth="12" strokeLinecap="round" strokeDasharray={`${share * c} ${c}`} />
      </svg>
      <figcaption className="text-center">
        <span className="block font-serif text-5xl font-semibold leading-none tabular-nums">{score}</span>
        <span className="mt-1 block text-sm opacity-70">out of {max}</span>
      </figcaption>
    </figure>
  )
}
