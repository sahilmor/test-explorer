// A row of answer-sheet bubbles with one marked. Decorative.
export default function OmrRow({ marked = 1, label, onDeep = false }: { marked?: number; label?: string; onDeep?: boolean }) {
  return (
    <div aria-hidden="true" className="inline-flex items-center gap-2">
      {label && <span className={`mr-1 font-serif text-sm italic ${onDeep ? 'text-deep-ink-2' : 'text-ink-3'}`}>{label}</span>}
      {['A', 'B', 'C', 'D'].map((l, i) => (
        <span
          key={l}
          className={`bubble ${i === marked
            ? onDeep ? 'border-marigold bg-marigold text-deep' : 'bubble-filled'
            : onDeep ? 'border-deep-ink-2/60 text-deep-ink-2' : 'border-line-strong text-ink-3'}`}
        >
          {l}
        </span>
      ))}
    </div>
  )
}
