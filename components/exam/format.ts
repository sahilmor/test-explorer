import type { Question, QuestionStatus, Section } from './types'

export const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0')

export function formatClock(seconds: number) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':')
}

export function formatDuration(minutes: number) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return [h && `${h} hour${h > 1 ? 's' : ''}`, m && `${m} min`].filter(Boolean).join(' ') || '0 min'
}

// Consecutive questions with the same subject form one section
export function sectionsOf(questions: Question[]): Section[] {
  const sections: Section[] = []
  questions.forEach((q, i) => {
    const last = sections.at(-1)
    if (last && last.subject === q.subject) last.end = i
    else sections.push({ subject: q.subject, start: i, end: i })
  })
  return sections
}

export const STATUS: Record<QuestionStatus, { label: string; className: string }> = {
  not_visited: { label: 'Not visited', className: 'border-line-strong bg-surface text-ink-3' },
  not_answered: { label: 'Not answered', className: 'border-danger bg-danger-soft text-danger' },
  answered: { label: 'Answered', className: 'border-brand bg-brand text-brand-ink' },
  review: { label: 'Marked for review', className: 'border-flag bg-flag-soft text-flag' },
  ans_and_review: { label: 'Answered and marked', className: 'border-flag bg-brand text-brand-ink' },
}

export const countStatuses = (statuses: QuestionStatus[]) =>
  Object.fromEntries(
    (Object.keys(STATUS) as QuestionStatus[]).map((s) => [s, statuses.filter((x) => x === s).length]),
  ) as Record<QuestionStatus, number>
