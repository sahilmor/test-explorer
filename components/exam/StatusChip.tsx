import { STATUS } from './format'
import type { QuestionStatus } from './types'

// Palette bubble. "Answered and marked" gets an ochre corner tick.
export function StatusChip({ status, children, className = '' }: { status: QuestionStatus; children?: React.ReactNode; className?: string }) {
  return (
    <span className={`relative grid place-items-center rounded-full border-[1.5px] text-sm font-semibold tabular-nums ${STATUS[status].className} ${className}`}>
      {children}
      {status === 'ans_and_review' && <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-surface bg-flag" />}
    </span>
  )
}
