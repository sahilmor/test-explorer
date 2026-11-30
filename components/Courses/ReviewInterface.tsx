'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import type { KeyedQuestion } from '@/lib/db/answer-keys'
import { isRight } from '@/lib/scoring'

type Outcome = 'correct' | 'wrong' | 'skipped'
type Filter = 'all' | Outcome

interface ReviewInterfaceProps {
  examTitle: string
  questions: KeyedQuestion[]
  userAnswers: Record<string, string>
  backLink: string
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']
const OUTCOME: Record<Outcome, { label: string; chip: string }> = {
  correct: { label: 'Correct', chip: 'border-brand bg-brand text-brand-ink' },
  wrong: { label: 'Wrong', chip: 'border-danger bg-danger-soft text-danger' },
  skipped: { label: 'Skipped', chip: 'border-line-strong bg-surface text-ink-2' },
}

export default function ReviewInterface({ examTitle, questions, userAnswers, backLink }: ReviewInterfaceProps) {
  const outcomes = useMemo(() => questions.map((q): Outcome => {
    const picked = userAnswers[q.id]
    if (!picked) return 'skipped'
    return isRight(q, picked) ? 'correct' : 'wrong'
  }), [questions, userAnswers])

  const [filter, setFilter] = useState<Filter>('all')
  const [index, setIndex] = useState(0)
  const visible = questions.map((_, i) => i).filter((i) => filter === 'all' || outcomes[i] === filter)
  const pos = visible.indexOf(index)

  if (questions.length === 0) {
    return (
      <div className="grid min-h-dvh place-items-center bg-paper p-6">
        <div className="card max-w-sm p-8 text-center">
          <h1 className="heading text-2xl">Nothing to review</h1>
          <p className="mt-2 text-sm text-ink-2">This test has no questions.</p>
          <Link href={backLink} className="btn btn-primary mt-6">Back to result</Link>
        </div>
      </div>
    )
  }

  const q = questions[index]
  const picked = userAnswers[q.id]
  const outcome = outcomes[index]
  const choose = (f: Filter) => {
    setFilter(f)
    const first = questions.findIndex((_, i) => f === 'all' || outcomes[i] === f)
    if (first >= 0) setIndex(first)
  }
  const count = (f: Filter) => (f === 'all' ? questions.length : outcomes.filter((o) => o === f).length)

  return (
    <div className="flex h-dvh flex-col bg-paper text-ink">
      <header className="relative z-10 border-b border-line bg-surface shadow-card">
        <div className="flex items-center gap-3 px-4 py-3 sm:px-6">
          <Link href={backLink} className="btn btn-secondary btn-sm">Back to result</Link>
          <h1 className="min-w-0 flex-1 truncate font-serif text-lg font-semibold">Review: {examTitle}</h1>
        </div>
        <nav aria-label="Filter questions" className="flex overflow-x-auto border-t border-line px-2 sm:px-4">
          {(['all', 'wrong', 'skipped', 'correct'] as Filter[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => choose(f)}
              disabled={count(f) === 0}
              aria-pressed={filter === f}
              className={`shrink-0 border-b-2 px-3 py-2.5 text-sm font-medium disabled:opacity-40 ${filter === f ? 'border-brand text-ink' : 'border-transparent text-ink-3 hover:text-ink'}`}
            >
              {f === 'all' ? 'All' : OUTCOME[f].label} <span className="tabular-nums text-ink-3">{count(f)}</span>
            </button>
          ))}
        </nav>
      </header>

      <div className="flex min-h-0 flex-1">
        <section className="min-w-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-3xl px-4 py-6 sm:px-8 sm:py-10">
            <article className="card overflow-hidden">
            <div className="flex flex-wrap items-center gap-3 border-b border-line bg-paper/60 px-5 py-3.5 sm:px-7">
              <h2 className="font-serif text-2xl font-semibold tabular-nums"><span className="sr-only">Question </span>{index + 1}<span className="text-base font-normal text-ink-3"> / {questions.length}</span></h2>
              <span className="tag">{q.subject}</span>
              <span className={`ml-auto rounded-full border px-2.5 py-0.5 text-xs font-semibold ${OUTCOME[outcome].chip}`}>{OUTCOME[outcome].label}</span>
            </div>
            <div className="px-5 py-6 sm:px-7 sm:py-8">

            <p className="font-serif text-[1.35rem] leading-[1.6] whitespace-pre-line">{q.text}</p>

            {q.answer != null ? (
              <dl className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className={`rounded-lg border-[1.5px] px-4 py-3.5 ${!picked ? 'border-line bg-surface' : outcome === 'correct' ? 'border-brand bg-brand-soft' : 'border-danger bg-danger-soft'}`}>
                  <dt className="text-xs font-semibold text-ink-3">Your answer</dt>
                  <dd className="mt-1 font-serif text-xl tabular-nums">{picked || 'Not answered'}</dd>
                </div>
                <div className="rounded-lg border-[1.5px] border-brand bg-brand-soft px-4 py-3.5">
                  <dt className="text-xs font-semibold text-brand-strong">Correct answer</dt>
                  <dd className="mt-1 font-serif text-xl tabular-nums">{q.answer}</dd>
                </div>
              </dl>
            ) : (
            <ul className="mt-6 space-y-3">
              {q.options.map((o, k) => {
                const mine = picked === o.id
                const tone = o.is_correct ? 'border-brand bg-brand-soft' : mine ? 'border-danger bg-danger-soft' : 'border-line bg-surface'
                return (
                  <li key={o.id} className={`flex items-center gap-4 rounded-lg border-[1.5px] px-4 py-3.5 ${tone}`}>
                    <span className={`bubble h-8 w-8 text-sm ${o.is_correct ? 'bubble-filled' : mine ? 'border-danger bg-danger text-white' : 'border-line-strong text-ink-2'}`}>
                      {LETTERS[k]}
                    </span>
                    <span className="flex-1 text-[16px] leading-7">{o.text}</span>
                    <span className="flex shrink-0 flex-col items-end gap-1 text-xs font-semibold">
                      {o.is_correct && <span className="text-brand-strong">Correct answer</span>}
                      {mine && <span className={o.is_correct ? 'text-brand-strong' : 'text-danger'}>Your answer</span>}
                    </span>
                  </li>
                )
              })}
            </ul>
            )}

            <section className="mt-8 border-l-2 border-brand bg-brand-soft/50 py-4 pl-5 pr-4">
              <h3 className="font-serif text-lg font-semibold">Explanation</h3>
              <p className="mt-2 text-[15px] leading-7 whitespace-pre-line text-ink-2">
                {q.explanation || 'No explanation has been added for this question yet.'}
              </p>
            </section>
            </div>
            </article>
          </div>
        </section>

        <aside aria-label="Questions" className="hidden w-72 shrink-0 overflow-y-auto border-l border-line bg-surface p-4 lg:block">
          <ul className="mb-4 space-y-2 text-sm text-ink-2">
            {(Object.keys(OUTCOME) as Outcome[]).map((o) => (
              <li key={o} className="flex items-center gap-2"><span aria-hidden="true" className={`h-4 w-4 rounded-full border-[1.5px] ${OUTCOME[o].chip}`} />{OUTCOME[o].label}</li>
            ))}
          </ul>
          <ol className="grid grid-cols-5 gap-x-2 gap-y-3 justify-items-center">
            {visible.map((i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Question ${i + 1}, ${OUTCOME[outcomes[i]].label}`}
                  aria-current={i === index ? 'step' : undefined}
                  className={`grid h-11 w-11 place-items-center rounded-full border-[1.5px] text-sm font-semibold tabular-nums ${OUTCOME[outcomes[i]].chip} ${i === index ? 'ring-2 ring-ink ring-offset-2 ring-offset-surface' : ''}`}
                >
                  {i + 1}
                </button>
              </li>
            ))}
          </ol>
        </aside>
      </div>

      <footer className="flex items-center justify-between gap-2 border-t border-line bg-surface px-4 py-3 sm:px-6">
        <button type="button" disabled={pos <= 0} onClick={() => setIndex(visible[pos - 1])} className="btn btn-secondary">Previous</button>
        <p className="text-sm tabular-nums text-ink-3">{pos + 1} of {visible.length}</p>
        <button type="button" disabled={pos < 0 || pos >= visible.length - 1} onClick={() => setIndex(visible[pos + 1])} className="btn btn-primary">Next</button>
      </footer>
    </div>
  )
}
