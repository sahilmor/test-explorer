// Shown by app/loading.tsx and app/dashboard/loading.tsx while a page fetches its data.
// Answer-sheet bubbles fill one after another (CSS in globals.css, still for reduced motion).
export default function PageLoading({ label = 'Loading' }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="grid min-h-[60vh] place-items-center px-4 py-16">
      <div className="flex flex-col items-center gap-4">
        <div className="flex gap-2.5 text-ink-3" aria-hidden="true">
          {['A', 'B', 'C', 'D'].map((letter, i) => (
            <span key={letter} className="bubble loading-bubble h-9 w-9 text-sm" style={{ animationDelay: `${i * 0.18}s` }}>
              {letter}
            </span>
          ))}
        </div>
        <p className="text-sm font-medium text-ink-2">{label}...</p>
      </div>
    </div>
  )
}
