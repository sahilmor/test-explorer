import { formatDuration, signed, STATUS } from './format'
import { StatusChip } from './StatusChip'
import type { ExamData, QuestionStatus } from './types'

// numerical: the paper has questions answered by typing a number (JEE Main Section B)
export function InstructionsList({ exam, numerical }: { exam: ExamData; numerical?: boolean }) {
  const items = [
    <>The timer at the top right counts down from <strong>{formatDuration(exam.duration_minutes)}</strong>. When it reaches zero, your test is submitted automatically.</>,
    <>{numerical ? <>Section A questions have four options and one correct answer. Section B questions, tagged <strong>Numerical</strong>, ask you to type a whole number.</> : 'Each question has four options and one correct answer.'} A correct answer scores <strong>{signed(exam.marks_correct)}</strong>, a wrong answer <strong>{signed(exam.marks_incorrect)}</strong>, and a question left blank <strong>{signed(exam.marks_unattempted)}</strong>.</>,
    <>Your answer is saved the moment you select it. If the connection drops, the screen tells you and keeps retrying. You can reload the page without losing saved answers or time.</>,
    <><strong>Save &amp; next</strong> moves to the next question. <strong>Mark for review &amp; next</strong> flags the question so you can come back. <strong>Clear response</strong> removes your answer.</>,
    <>A question you answered and marked for review is still scored.</>,
    <>You can answer in any order. Use the subject tabs and the question palette to move around.</>,
  ]
  return (
    <ol className="space-y-3">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3 text-[15px] leading-7 text-ink-2">
          <span className="mt-0.5 font-serif text-lg font-semibold leading-6 text-brand tabular-nums">{String(i + 1).padStart(2, '0')}</span>
          <span>{item}</span>
        </li>
      ))}
    </ol>
  )
}

export function StatusLegend({ counts }: { counts?: Record<QuestionStatus, number> }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-3">
      {(Object.keys(STATUS) as QuestionStatus[]).map((status) => (
        <li key={status} className="flex items-center gap-2.5 text-sm text-ink-2">
          <StatusChip status={status} className="h-8 w-8 shrink-0 text-xs">{counts?.[status] ?? ''}</StatusChip>
          {STATUS[status].label}
        </li>
      ))}
    </ul>
  )
}
