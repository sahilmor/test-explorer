'use client'

import { useState } from 'react'
import { LogoMark } from '@/components/layout/logo'
import { ExamCalculator } from '../modals/ExamCalculator'
import { QuestionPaperModal } from '../modals/QuestionPaperModal'
import { SubmitConfirmationModal } from '../modals/SubmitConfirmationModal'
import { ExamDialog } from '../ExamDialog'
import { InstructionsList, StatusLegend } from '../Instructions'
import { StatusChip } from '../StatusChip'
import { countStatuses, formatClock, signed } from '../format'
import type { Confidence, ExamData, Question, QuestionStatus, SaveState, Section } from '../types'

interface Props {
  exam: ExamData
  questions: Question[]
  sections: Section[]
  candidate: string
  index: number
  answers: Record<string, string>
  confidence: Record<string, Confidence>
  statusOf: (i: number) => QuestionStatus
  timeLeft: number
  saveState: SaveState
  onNavigate: (index: number) => void
  onAnswer: (questionId: string, optionId: string) => void
  onConfidence: (questionId: string, level: Confidence) => void
  onSaveNext: () => void
  onReviewNext: () => void
  onClear: () => void
  onSubmit: () => void
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']
const SAVE: Record<SaveState, { label: string; tone: string }> = {
  saved: { label: 'All answers saved', tone: 'bg-brand' },
  saving: { label: 'Saving', tone: 'bg-flag' },
  retrying: { label: 'Not saved, retrying', tone: 'bg-danger' },
}
const isAnswered = (s: QuestionStatus) => s === 'answered' || s === 'ans_and_review'
const CONFIDENCE: { level: Confidence; label: string }[] = [
  { level: 'sure', label: 'Sure' },
  { level: 'half', label: '50-50' },
  { level: 'guess', label: 'Guess' },
]

export function TestStage(props: Props) {
  const { exam, questions, sections, candidate, index, answers, confidence, statusOf, timeLeft, saveState, onNavigate, onAnswer, onConfidence, onSaveNext, onReviewNext, onClear, onSubmit } = props
  const [panel, setPanel] = useState<null | 'paper' | 'instructions' | 'submit'>(null)
  const [calculator, setCalculator] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)

  const q = questions[index]
  const section = sections.find((s) => index >= s.start && index <= s.end) ?? sections[0]
  const statuses = questions.map((_, i) => statusOf(i))
  const counts = countStatuses(statuses)
  const answered = counts.answered + counts.ans_and_review
  const sectionAnswered = statuses.slice(section.start, section.end + 1).filter(isAnswered).length
  const sectionSize = section.end - section.start + 1
  const lowTime = timeLeft <= 300
  const initials = candidate.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()
  const jump = (i: number) => { onNavigate(i); setPanel(null); setPaletteOpen(false) }

  const palette = (
    <div className="flex h-full flex-col">
      <div className="border-b border-line px-5 py-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-serif text-lg font-semibold">{sections.length > 1 ? section.subject : 'Questions'}</h2>
          <p className="text-xs tabular-nums text-ink-3">{sectionAnswered} of {sectionSize} answered</p>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
          <div className="h-full rounded-full bg-brand" style={{ width: `${(sectionAnswered / sectionSize) * 100}%` }} />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-5">
        <ol className="grid grid-cols-5 gap-x-2 gap-y-3">
          {questions.slice(section.start, section.end + 1).map((item, k) => {
            const i = section.start + k
            return (
              <li key={item.id} className="grid place-items-center">
                <button
                  type="button"
                  onClick={() => jump(i)}
                  aria-label={`Question ${i + 1}`}
                  aria-current={i === index ? 'step' : undefined}
                  className={`rounded-full ${i === index ? 'ring-2 ring-ink ring-offset-2 ring-offset-surface' : ''}`}
                >
                  <StatusChip status={statusOf(i)} className="h-11 w-11">{i + 1}</StatusChip>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
      <div className="border-t border-line bg-paper px-5 py-4">
        <StatusLegend counts={counts} />
        <button type="button" onClick={() => setPanel('submit')} className="btn btn-primary mt-4 w-full">Submit test</button>
      </div>
    </div>
  )

  return (
    <div className="flex h-dvh flex-col bg-paper text-ink">
      <header className="relative z-10 border-b border-line bg-surface shadow-card">
        <div className="flex items-center gap-4 px-4 py-3 sm:px-6">
          <LogoMark className="hidden sm:grid" />
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-serif text-lg font-semibold leading-tight">{exam.title}</h1>
            <p role="status" className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-3">
              <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${SAVE[saveState].tone}`} />
              <span className={saveState === 'retrying' ? 'font-semibold text-danger' : ''}>{SAVE[saveState].label}</span>
            </p>
          </div>

          <div className="hidden w-56 md:block" aria-label={`${answered} of ${questions.length} answered`}>
            <div className="flex justify-between text-xs text-ink-3">
              <span>Answered</span>
              <span className="tabular-nums"><strong className="text-ink">{answered}</strong> / {questions.length}</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
              <div className="h-full rounded-full bg-brand" style={{ width: `${(answered / questions.length) * 100}%` }} />
            </div>
          </div>

          <div className={`rounded-md px-3.5 py-1.5 text-right ${lowTime ? 'bg-danger text-white' : 'bg-deep text-deep-ink'}`}>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] opacity-75">Time left</p>
            <p className="font-serif text-xl font-semibold leading-6 tabular-nums">{formatClock(timeLeft)}</p>
          </div>
          {/* Below lg the palette (with its Submit) sits behind "Questions", so keep Submit in reach here */}
          <button type="button" onClick={() => setPanel('submit')} className="btn btn-primary btn-sm lg:hidden">Submit</button>
          <div className="hidden items-center gap-2.5 lg:flex">
            <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-full bg-surface-2 text-xs font-semibold">{initials}</span>
            <div className="max-w-32">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-3">Candidate</p>
              <p className="truncate text-sm font-medium">{candidate}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1 border-t border-line bg-paper px-3 py-2 sm:flex-row sm:items-center sm:gap-3 sm:px-5">
          <nav aria-label="Subjects" className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto">
            {sections.length > 1 && sections.map((s) => {
              const active = s === section
              const done = statuses.slice(s.start, s.end + 1).filter(isAnswered).length
              return (
                <button
                  key={s.subject}
                  type="button"
                  onClick={() => onNavigate(s.start)}
                  aria-current={active ? 'true' : undefined}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium ${active ? 'border-brand bg-brand-soft text-brand-strong' : 'border-line bg-surface text-ink-2 hover:border-line-strong hover:text-ink'}`}
                >
                  {s.subject}
                  <span className={`rounded-full px-1.5 text-xs tabular-nums ${active ? 'bg-brand text-brand-ink' : 'bg-surface-2 text-ink-3'}`}>{done}/{s.end - s.start + 1}</span>
                </button>
              )
            })}
          </nav>
          <div className="flex shrink-0 items-center justify-end gap-1">
            <button type="button" onClick={() => setPanel('paper')} className="btn btn-ghost btn-sm hidden sm:inline-flex">Question paper</button>
            <button type="button" onClick={() => setPanel('instructions')} className="btn btn-ghost btn-sm hidden sm:inline-flex">Instructions</button>
            <button type="button" aria-pressed={calculator} onClick={() => setCalculator(!calculator)} className={`btn btn-sm ${calculator ? 'btn-secondary' : 'btn-ghost'}`}>Calculator</button>
            <button type="button" onClick={() => setPaletteOpen(true)} className="btn btn-secondary btn-sm lg:hidden">Questions</button>
          </div>
        </div>
      </header>

      {saveState === 'retrying' && (
        <p role="alert" className="bg-danger px-4 py-2 text-center text-sm font-medium text-white">
          Your latest answer is not saved yet. Check your connection. We keep retrying.
        </p>
      )}

      <div className="flex min-h-0 flex-1">
        <section aria-labelledby="question-heading" className="min-w-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-3xl px-4 py-6 sm:px-8 sm:py-10">
            <article className="card overflow-hidden">
              <div className="flex flex-wrap items-center gap-3 border-b border-line bg-paper/60 px-5 py-3.5 sm:px-7">
                <h2 id="question-heading" className="font-serif text-2xl font-semibold tabular-nums">
                  <span className="sr-only">Question </span>{index + 1}<span className="text-base font-normal text-ink-3"> / {questions.length}</span>
                </h2>
                <div className="ml-auto flex flex-wrap gap-1.5">
                  {sections.length > 1 && <span className="tag">{q.subject}</span>}
                  {q.options.length === 0 && <span className="tag">Numerical</span>}
                  <span className="tag"><span className="font-semibold text-brand">{signed(exam.marks_correct)}</span> correct</span>
                  <span className="tag"><span className="font-semibold text-danger">{signed(exam.marks_incorrect)}</span> wrong</span>
                </div>
              </div>

              <div className="px-5 py-6 sm:px-7 sm:py-8">
                {q.direction && (
                  <div className="mb-6 border-l-2 border-flag bg-flag-soft/50 py-3 pl-4 pr-3 text-[15px] leading-7 whitespace-pre-line text-ink-2">
                    {q.direction}
                  </div>
                )}

                <p className="font-serif text-[1.35rem] leading-[1.6] whitespace-pre-line">{q.text}</p>

                {q.options.length === 0 ? (
                  <div className="mt-7">
                    <label htmlFor={`num-${q.id}`} className="label">Your answer</label>
                    <input
                      key={q.id}
                      id={`num-${q.id}`}
                      type="text"
                      inputMode="decimal"
                      autoComplete="off"
                      value={answers[q.id] ?? ''}
                      onChange={(e) => { const v = e.target.value.replace(/[^0-9.-]/g, ''); if (/^-?\d*\.?\d*$/.test(v)) onAnswer(q.id, v) }}
                      placeholder="Type a number"
                      className="field max-w-xs font-serif text-xl tabular-nums"
                    />
                  </div>
                ) : (
                <fieldset className="mt-7">
                  <legend className="sr-only">Options for question {index + 1}</legend>
                  <div className="space-y-2.5">
                    {q.options.map((option, k) => {
                      const checked = answers[q.id] === option.id
                      return (
                        <label
                          key={option.id}
                          className={`flex cursor-pointer items-center gap-4 rounded-lg border-[1.5px] px-4 py-3.5 ${checked ? 'border-brand bg-brand-soft' : 'border-line bg-surface hover:border-line-strong hover:bg-paper'} has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand has-[:focus-visible]:ring-offset-2`}
                        >
                          <input type="radio" name={`q-${q.id}`} checked={checked} onChange={() => onAnswer(q.id, option.id)} className="sr-only" />
                          <span className={`bubble h-8 w-8 text-sm ${checked ? 'bubble-filled' : 'border-line-strong text-ink-2'}`}>{LETTERS[k]}</span>
                          <span className="text-[16px] leading-7">{option.text}</span>
                        </label>
                      )
                    })}
                  </div>
                </fieldset>
                )}
                {answers[q.id] ? (
                  <div className="mt-5 flex flex-wrap items-center gap-2" role="group" aria-label="How sure are you of this answer?">
                    <span className="mr-1 text-sm font-medium text-ink-2">How sure are you?</span>
                    {CONFIDENCE.map(({ level, label }) => {
                      const on = confidence[q.id] === level
                      return (
                        <button
                          key={level}
                          type="button"
                          aria-pressed={on}
                          onClick={() => onConfidence(q.id, level)}
                          className={`rounded-full border px-3.5 py-1 text-sm font-medium ${on ? 'border-brand bg-brand text-brand-ink' : 'border-line-strong bg-surface text-ink-2 hover:border-brand hover:text-ink'}`}
                        >
                          {label}
                        </button>
                      )
                    })}
                    <span className="text-xs text-ink-3">Your result shows which ones paid off.</span>
                  </div>
                ) : (
                  <p className="mt-5 text-xs text-ink-3">{q.options.length === 0 ? 'Type the number. It is saved as you type.' : 'Select an option. It is saved straight away.'}</p>
                )}
              </div>
            </article>
          </div>
        </section>

        <aside aria-label="Question palette" className="hidden w-[22rem] shrink-0 border-l border-line bg-surface lg:block">
          {palette}
        </aside>
      </div>

      <footer className="border-t border-line bg-surface">
        <div className="flex flex-wrap items-center gap-2 px-4 py-3 sm:px-6">
          <button type="button" onClick={onReviewNext} className="btn btn-secondary">
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-flag" />Mark for review &amp; next
          </button>
          <button type="button" onClick={onClear} disabled={!answers[q.id]} className="btn btn-ghost">Clear response</button>
          <div className="ml-auto flex gap-2">
            <button type="button" onClick={() => onNavigate(index - 1)} disabled={index === 0} className="btn btn-secondary">Previous</button>
            <button type="button" onClick={onSaveNext} className="btn btn-primary px-6">{index === questions.length - 1 ? 'Save' : 'Save & next'}</button>
          </div>
        </div>
      </footer>

      {paletteOpen && (
        <div className="fixed inset-0 z-[110] lg:hidden">
          <button type="button" aria-label="Close questions" onClick={() => setPaletteOpen(false)} className="absolute inset-0 bg-ink/50" />
          <div className="absolute inset-y-0 right-0 flex w-[min(22rem,92vw)] flex-col bg-surface shadow-card">
            <div className="flex items-center justify-between border-b border-line px-5 py-3">
              <h2 className="text-sm font-semibold">Questions</h2>
              <button type="button" onClick={() => setPaletteOpen(false)} className="btn btn-ghost btn-sm">Close</button>
            </div>
            <div className="min-h-0 flex-1">{palette}</div>
          </div>
        </div>
      )}

      {calculator && <ExamCalculator onClose={() => setCalculator(false)} />}
      {panel === 'paper' && <QuestionPaperModal questions={questions} sections={sections} statusOf={statusOf} onJump={jump} onClose={() => setPanel(null)} />}
      {panel === 'instructions' && (
        <ExamDialog title="Instructions" onClose={() => setPanel(null)} wide>
          <InstructionsList exam={exam} numerical={questions.some((x) => x.options.length === 0)} />
        </ExamDialog>
      )}
      {panel === 'submit' && (
        <SubmitConfirmationModal timeLeft={timeLeft} sections={sections} statusOf={statusOf} onCancel={() => setPanel(null)} onConfirm={() => { setPanel(null); onSubmit() }} />
      )}
    </div>
  )
}
