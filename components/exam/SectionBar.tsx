import type { Section } from './types'

// One teal tint per subject, so the paper's shape is visible at a glance
export const SECTION_TINTS = ['bg-brand', 'bg-brand/75', 'bg-brand/50', 'bg-brand/30', 'bg-brand/20', 'bg-brand/10']

export function SectionBar({ sections, total }: { sections: Section[]; total: number }) {
  return (
    <div>
      <div className="flex h-3 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
        {sections.map((s, i) => (
          <div key={s.subject} className={`${SECTION_TINTS[i % SECTION_TINTS.length]} border-r-2 border-surface last:border-r-0`} style={{ width: `${((s.end - s.start + 1) / total) * 100}%` }} />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {sections.map((s, i) => (
          <li key={s.subject} className="flex items-center gap-2 text-ink-2">
            <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${SECTION_TINTS[i % SECTION_TINTS.length]}`} />
            <span className="font-medium text-ink">{s.subject}</span>
            <span className="tabular-nums text-ink-3">Q{s.start + 1} to {s.end + 1}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
