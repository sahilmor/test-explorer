'use client'

import { useState } from 'react'
import Link from 'next/link'
import Logo from '@/components/layout/logo'
import { InstructionsList, StatusLegend } from '../Instructions'
import { SectionBar } from '../SectionBar'
import { formatDuration, signed } from '../format'
import type { ExamData, Section } from '../types'

interface Props {
  exam: ExamData
  sections: Section[]
  questionCount: number
  numerical?: boolean
  candidate: string
  starting: boolean
  onStart: () => void
}

export function StartStage({ exam, sections, questionCount, numerical, candidate, starting, onStart }: Props) {
  const [agreed, setAgreed] = useState(false)
  const maxMarks = questionCount * exam.marks_correct
  const facts = [
    ['Questions', String(questionCount)],
    ['Duration', formatDuration(exam.duration_minutes)],
    ['Maximum marks', String(maxMarks)],
    ['Marking', `${signed(exam.marks_correct)} / ${signed(exam.marks_incorrect)}`],
  ]
  const initials = candidate.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()

  return (
    <div className="min-h-dvh bg-paper">
      <header className="border-b border-line bg-surface">
        <div className="page flex h-16 items-center justify-between">
          <Logo href="/categories" />
          <Link href={exam.course_id ? `/courses/${exam.course_id}` : '/categories'} className="btn btn-ghost btn-sm">Back to exam</Link>
        </div>
      </header>

      <section className="bg-deep text-deep-ink">
        <div className="page grid gap-8 pb-16 pt-10 lg:grid-cols-[1fr_360px] lg:pb-28 lg:pt-14">
          <div>
            <p className="eyebrow text-marigold">Before you begin</p>
            <h1 className="display mt-4 text-4xl text-deep-ink sm:text-5xl">{exam.title}</h1>
            <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-lg bg-deep-ink/15 sm:grid-cols-4">
              {facts.map(([label, value]) => (
                <div key={label} className="bg-deep-2 px-4 py-4">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-deep-ink-2">{label}</dt>
                  <dd className="mt-1.5 font-serif text-2xl font-semibold tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <div className="page grid gap-10 pb-16 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 pt-10">
          {sections.length > 1 && (
            <section aria-labelledby="sections-heading">
              <h2 id="sections-heading" className="heading text-2xl">How the paper is split</h2>
              <div className="mt-5"><SectionBar sections={sections} total={questionCount} /></div>
            </section>
          )}

          <section className="mt-12" aria-labelledby="instructions-heading">
            <h2 id="instructions-heading" className="heading text-2xl">Instructions</h2>
            <div className="mt-6"><InstructionsList exam={exam} numerical={numerical} /></div>
          </section>

          <section className="mt-12" aria-labelledby="palette-heading">
            <h2 id="palette-heading" className="heading text-2xl">Reading the question palette</h2>
            <p className="mt-2 text-ink-2">Each question number is a bubble. Its colour tells you its status.</p>
            <div className="card-flat mt-5 max-w-lg p-5"><StatusLegend /></div>
          </section>
        </div>

        <aside className="lg:-mt-48">
          <div className="card lg:sticky lg:top-6">
            <div className="flex items-center gap-4 p-6">
              <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-full bg-brand-soft font-serif text-lg font-semibold text-brand-strong">{initials}</span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-3">Candidate</p>
                <p className="truncate font-serif text-xl font-semibold">{candidate}</p>
              </div>
            </div>
            <dl className="rule-dashed mx-6 space-y-2.5 py-5 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-ink-3">Test</dt><dd className="text-right font-medium">{exam.title}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-ink-3">Time allowed</dt><dd className="font-medium">{formatDuration(exam.duration_minutes)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-ink-3">Maximum marks</dt><dd className="font-medium tabular-nums">{maxMarks}</dd></div>
            </dl>
            <div className="rule-dashed mx-6 py-5">
              <label className="flex cursor-pointer gap-3 rounded-md border border-line p-3.5 text-sm leading-6 text-ink-2 has-[:checked]:border-brand has-[:checked]:bg-brand-soft">
                <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[var(--brand)]" />
                I have read the instructions. The timer starts when I press Begin.
              </label>
              <button type="button" disabled={!agreed || starting} onClick={onStart} className="btn btn-primary btn-lg mt-4 w-full">
                {starting ? 'Starting...' : 'Begin test'}
              </button>
              <p className="hint text-center">Keep this tab open until you submit.</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
