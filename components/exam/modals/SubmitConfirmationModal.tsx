import { ExamDialog } from '../ExamDialog'
import { countStatuses, formatClock } from '../format'
import type { QuestionStatus, Section } from '../types'

interface Props {
  timeLeft: number
  sections: Section[]
  statusOf: (i: number) => QuestionStatus
  onConfirm: () => void
  onCancel: () => void
}

export function SubmitConfirmationModal({ timeLeft, sections, statusOf, onConfirm, onCancel }: Props) {
  const rows = sections.map((s) => {
    const c = countStatuses(Array.from({ length: s.end - s.start + 1 }, (_, k) => statusOf(s.start + k)))
    return { subject: s.subject, answered: c.answered + c.ans_and_review, notAnswered: c.not_answered, review: c.review + c.ans_and_review, notVisited: c.not_visited }
  })
  const total = rows.reduce((t, r) => ({ answered: t.answered + r.answered, notAnswered: t.notAnswered + r.notAnswered, review: t.review + r.review, notVisited: t.notVisited + r.notVisited }), { answered: 0, notAnswered: 0, review: 0, notVisited: 0 })
  const shown = rows.length > 1 ? [...rows, { subject: 'Total', ...total }] : rows
  // Includes questions marked for review without an answer
  const unanswered = sections.reduce((n, s) => n + s.end - s.start + 1, 0) - total.answered

  return (
    <ExamDialog
      title="Submit your test?"
      onClose={onCancel}
      wide
      footer={<>
        <button type="button" onClick={onCancel} className="btn btn-secondary">Keep working</button>
        <button type="button" onClick={onConfirm} className="btn btn-primary">Submit test</button>
      </>}
    >
      <p className="text-[15px] leading-7 text-ink-2">
        You have <strong className="tabular-nums text-ink">{formatClock(timeLeft)}</strong> left. After you submit, you cannot change any answer.
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[480px] text-sm">
          <thead className="text-left text-ink-3">
            <tr className="border-b border-line">
              {['Section', 'Answered', 'Not answered', 'Marked for review', 'Not visited'].map((h) => <th key={h} className="py-2 pr-3 font-medium">{h}</th>)}
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {shown.map((r) => (
              <tr key={r.subject} className={`border-b border-line last:border-0 ${r.subject === 'Total' ? 'font-semibold' : ''}`}>
                <td className="py-2.5 pr-3 font-medium">{r.subject}</td>
                <td className="py-2.5 pr-3 text-brand">{r.answered}</td>
                <td className="py-2.5 pr-3 text-danger">{r.notAnswered}</td>
                <td className="py-2.5 pr-3 text-flag">{r.review}</td>
                <td className="py-2.5 pr-3 text-ink-2">{r.notVisited}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {unanswered > 0 && (
        <p className="mt-4 rounded-md bg-flag-soft px-3 py-2 text-sm text-ink">
          {unanswered} question{unanswered === 1 ? ' is' : 's are'} still unanswered.
        </p>
      )}
    </ExamDialog>
  )
}
