import { ExamDialog } from '../ExamDialog'
import { STATUS } from '../format'
import type { Question, QuestionStatus, Section } from '../types'

interface Props {
  questions: Question[]
  sections: Section[]
  statusOf: (i: number) => QuestionStatus
  onJump: (index: number) => void
  onClose: () => void
}

export function QuestionPaperModal({ questions, sections, statusOf, onJump, onClose }: Props) {
  return (
    <ExamDialog title="Question paper" onClose={onClose} wide>
      {sections.map((section) => (
        <section key={section.subject} className="mb-6 last:mb-0">
          {sections.length > 1 && <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-3">{section.subject}</h3>}
          <ol className="divide-y divide-line rounded-md border border-line">
            {questions.slice(section.start, section.end + 1).map((q, k) => {
              const i = section.start + k
              return (
                <li key={q.id}>
                  <button type="button" onClick={() => onJump(i)} className="flex w-full gap-3 px-4 py-3 text-left hover:bg-surface-2">
                    <span className="w-8 shrink-0 text-sm font-semibold tabular-nums text-ink-3">{i + 1}</span>
                    <span className="line-clamp-2 flex-1 font-serif text-[15px] leading-6">{q.text}</span>
                    <span className="hidden shrink-0 text-xs text-ink-3 sm:block">{STATUS[statusOf(i)].label}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        </section>
      ))}
    </ExamDialog>
  )
}
