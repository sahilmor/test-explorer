import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { MIN_PEERS, peerStats, type PeerRow } from '@/lib/peers'
import { getKeyedQuestions } from '@/lib/db/answer-keys'
import { scoreAnswers } from '@/lib/scoring'
import ScoreRing from '@/components/results/score-ring'
import { signed } from '@/components/exam/format'
import { formatDate } from '@/lib/dates'
import { confidenceReport, timeReport } from '@/lib/strategy'
import { ConfidencePanel, TimePanel } from '@/components/results/strategy-report'
import StartMistakesMock from '@/components/results/start-mistakes-mock'
import type { Progress } from '@/components/exam/types'

export const metadata: Metadata = { title: 'Result' }

const minutes = (s: number) => `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`

export default async function ResultPage({ params }: { params: Promise<{ attemptId: string }> }) {
  const supabase = await createClient()
  const { attemptId } = await params

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return redirect('/login')

  const { data: attempt } = await supabase
    .from('exam_attempts')
    .select('*, mock_tests(title, course_id, owner_id, duration_minutes, marks_correct, marks_incorrect, marks_unattempted)')
    .eq('id', attemptId)
    .eq('user_id', user.id)
    .eq('status', 'completed')
    .maybeSingle()
  if (!attempt) return notFound()

  const mock = attempt.mock_tests as unknown as {
    title: string; course_id: string; owner_id: string | null; duration_minutes: number
    marks_correct: number; marks_incorrect: number; marks_unattempted: number
  }
  const personal = !!mock.owner_id // a mistakes mock: no rank or comparison with other students
  const marks = { correct: Number(mock.marks_correct), incorrect: Number(mock.marks_incorrect), unattempted: Number(mock.marks_unattempted) }
  // Independent reads run together; the rank table is for the real paper, so only a mock with the same maximum marks gets a rank
  const [questions, { data: rankBands }, { count: openCards }, { data: peerRows }] = await Promise.all([
    getKeyedQuestions(attempt.mock_test_id),
    supabase.from('exam_rank_predictions').select('min_score, max_score, approx_rank, approx_percentile').eq('course_id', mock.course_id),
    supabase.from('mistake_cards').select('question_id', { count: 'exact', head: true }).eq('user_id', user.id).is('mastered_at', null),
    // Students may read only their own attempts, so the server reads everyone's scores for the comparison.
    // ponytail: reads every attempt of this mock (Supabase caps at 1000 rows); move to a SQL view as numbers grow
    personal
      ? Promise.resolve({ data: [] as PeerRow[] })
      : createAdminClient().from('exam_attempts').select('user_id, score, time_taken_seconds, completed_at').eq('mock_test_id', attempt.mock_test_id).eq('status', 'completed').limit(1000),
  ])
  const r = scoreAnswers(questions, attempt.answers || {}, marks)

  // The saved score is the record; the breakdown is recomputed for display
  const score = Number(attempt.score)
  const maxMarks = Number(attempt.total_marks)
  const percentage = maxMarks > 0 ? (score / maxMarks) * 100 : 0
  const attempted = r.correct + r.incorrect
  const accuracy = attempted > 0 ? Math.round((r.correct / attempted) * 100) : 0
  const timeTaken = attempt.time_taken_seconds ?? 0

  const paperMarks = Math.max(0, ...(rankBands ?? []).map((b) => Number(b.max_score)))
  const fullLength = paperMarks > 0 && maxMarks === paperMarks
  const prediction = fullLength ? (rankBands ?? []).find((b) => Number(b.min_score) <= score && score <= Number(b.max_score)) : undefined

  // Exam strategy and the mistakes deck
  const progress = (attempt.progress ?? {}) as Progress
  const confidence = confidenceReport(questions, attempt.answers || {}, progress.confidence, marks)
  const timing = timeReport(questions, attempt.answers || {}, progress, marks)
  const { count: masteredNow } = personal
    ? await supabase.from('mistake_cards').select('question_id', { count: 'exact', head: true }).eq('user_id', user.id).in('question_id', questions.map((q) => q.id)).gte('mastered_at', attempt.started_at)
    : { count: 0 }
  const lucky = confidence.levels.half.correct + confidence.levels.guess.correct
  // Attempts from before the deck existed (no timing data) added nothing to it
  const deckTracked = progress.first !== undefined

  // Real figures from other students' first attempts at this mock, once there are enough of them
  const peers = personal ? null : peerStats((peerRows ?? []) as PeerRow[], user.id, score)

  const earned = r.correct * marks.correct
  const lost = r.incorrect * Math.abs(marks.incorrect)
  const leftOver = r.unattempted * marks.correct
  const scale = Math.max(1, earned + lost + leftOver)
  const flow = [
    { label: 'Earned', sub: `${r.correct} correct × ${signed(marks.correct)}`, value: `+${earned}`, width: earned, bar: 'bg-brand', text: 'text-brand' },
    { label: 'Lost to wrong answers', sub: `${r.incorrect} wrong × ${signed(marks.incorrect)}`, value: lost ? `−${lost}` : '0', width: lost, bar: 'bg-danger', text: 'text-danger' },
    { label: 'Left unattempted', sub: `${r.unattempted} skipped, worth up to`, value: String(leftOver), width: leftOver, bar: 'bg-line-strong', text: 'text-ink-2' },
  ]
  const stats = [
    ['Accuracy', `${accuracy}%`, 'of attempted questions'],
    ['Attempted', `${attempted} / ${questions.length}`, 'questions'],
    ['Time taken', minutes(timeTaken), `of ${mock.duration_minutes} minutes`],
    personal
      ? ['Still to fix', String(openCards ?? 0), 'questions in your deck']
      : prediction
        ? ['Estimated rank', String(prediction.approx_rank), `${prediction.approx_percentile} percentile, from 2025 results`]
        : ['Estimated rank', 'Full mocks only', paperMarks > 0 ? 'take a full-length mock to see it' : 'not available for this exam yet'],
  ]

  return (
    <div className="pb-16">
      <section className="bg-deep text-deep-ink">
        <div className="page grid items-center gap-10 pb-24 pt-8 md:grid-cols-[1fr_auto] md:pt-10">
          <div>
            <nav aria-label="Breadcrumb" className="text-sm text-deep-ink-2">
              <Link href="/dashboard/exams" className="hover:text-deep-ink">My attempts</Link> <span aria-hidden="true">/</span> Result
            </nav>
            <p className="eyebrow mt-8 text-marigold">Your result</p>
            <h1 className="display mt-3 text-4xl text-deep-ink sm:text-5xl">{mock.title}</h1>
            <p className="mt-3 text-deep-ink-2">
              Submitted {formatDate(attempt.completed_at, { dateStyle: 'medium', timeStyle: 'short' })}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`/mocktest/attempt/${attemptId}/review`} className="btn btn-lg btn-on-deep">Review answers</Link>
              {!personal && <Link href={`/mocktest/${attempt.mock_test_id}`} className="btn btn-lg border border-deep-ink/30 text-deep-ink hover:bg-deep-2">Retake test</Link>}
            </div>
          </div>
          <div className="justify-self-center md:justify-self-end">
            <ScoreRing score={score} max={maxMarks} />
            <p className="mt-3 text-center text-sm tabular-nums text-deep-ink-2">{percentage.toFixed(1)}% of maximum marks</p>
          </div>
        </div>
      </section>

      <div className="page -mt-14 space-y-8">
        {user.is_anonymous && (
          <section className="card flex flex-wrap items-center justify-between gap-4 border-l-4 border-l-brand p-5 sm:p-6" aria-labelledby="save-heading">
            <div className="max-w-2xl">
              <h2 id="save-heading" className="heading text-xl">Save this result</h2>
              <p className="mt-1 text-[15px] leading-7 text-ink-2">You took this test as a guest. Create a free account to keep it, with its answer review and your mistakes deck. Guest results are lost if you clear your browser.</p>
            </div>
            <Link href="/signup" className="btn btn-primary">Sign up free</Link>
          </section>
        )}
        <section className="card p-6 sm:p-8" aria-labelledby="flow-heading">
          <h2 id="flow-heading" className="heading text-2xl">Where your marks went</h2>
          <div className="mt-6 flex h-4 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
            {flow.map((f) => <div key={f.label} className={`${f.bar} border-r-2 border-surface last:border-r-0`} style={{ width: `${(f.width / scale) * 100}%` }} />)}
          </div>
          <dl className="mt-6 grid gap-6 sm:grid-cols-3">
            {flow.map((f) => (
              <div key={f.label} className="border-l-2 border-line pl-4">
                <dt className="flex items-center gap-2 text-sm font-medium text-ink-2"><span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${f.bar}`} />{f.label}</dt>
                <dd className={`mt-1 font-serif text-4xl font-semibold tabular-nums ${f.text}`}>{f.value}</dd>
                <dd className="mt-1 text-sm text-ink-3">{f.sub}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="grid gap-8 lg:grid-cols-2">
          <ConfidencePanel report={confidence} attemptId={attemptId} />
          <TimePanel report={timing} timeTaken={timeTaken} />
        </div>

        <section className="card-flat flex flex-wrap items-center justify-between gap-4 border-l-4 border-l-marigold p-5 sm:p-6" aria-labelledby="deck-heading">
          <div>
            <h2 id="deck-heading" className="font-serif text-xl font-semibold">Your mistakes deck</h2>
            <p className="mt-1 text-[15px] leading-7 text-ink-2">
              {personal
                ? <>You fixed {masteredNow ?? 0} {masteredNow === 1 ? 'question' : 'questions'} this round (right twice in a row). {openCards ?? 0} still to fix.</>
                : !deckTracked
                ? <>Tests you take from now on add their wrong answers and lucky guesses here. {openCards ?? 0} {openCards === 1 ? 'question is' : 'questions are'} waiting to be fixed.</>
                : <>This test added {r.incorrect} wrong {r.incorrect === 1 ? 'answer' : 'answers'}{lucky ? ` and ${lucky} lucky ${lucky === 1 ? 'guess' : 'guesses'}` : ''}. {openCards ?? 0} {openCards === 1 ? 'question is' : 'questions are'} waiting to be fixed.</>}
            </p>
          </div>
          {(openCards ?? 0) > 0 && <StartMistakesMock />}
        </section>

        <dl className="card-flat grid grid-cols-2 divide-line lg:grid-cols-4 lg:divide-x [&>div:nth-child(-n+2)]:max-lg:border-b [&>div:nth-child(odd)]:max-lg:border-r">
          {stats.map(([label, value, note]) => (
            <div key={label} className="border-line p-5 sm:p-6">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-3">{label}</dt>
              <dd className="mt-2 font-serif text-3xl font-semibold tabular-nums">{value}</dd>
              <dd className="mt-1 text-sm text-ink-3">{note}</dd>
            </div>
          ))}
        </dl>

        <div className={`grid gap-8 ${personal ? '' : 'lg:grid-cols-[1.5fr_1fr]'}`}>
          <section className="card p-6 sm:p-8" aria-labelledby="subject-heading">
            <h2 id="subject-heading" className="heading text-2xl">By subject</h2>
            <ul className="mt-6 space-y-6">
              {r.sections.map((s) => (
                <li key={s.subject}>
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="font-semibold">{s.subject}</p>
                    <p className="font-serif text-lg font-semibold tabular-nums">{s.score}<span className="text-sm font-normal text-ink-3"> / {s.total}</span></p>
                  </div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
                    <div className={`h-full rounded-full ${s.score < 0 ? 'bg-danger' : 'bg-brand'}`} style={{ width: `${s.total ? Math.max(s.score < 0 ? 3 : 0, (Math.abs(s.score) / s.total) * 100) : 0}%` }} />
                  </div>
                  <p className="mt-2 flex gap-4 text-xs tabular-nums text-ink-3">
                    <span><strong className="text-brand">{s.correct}</strong> correct</span>
                    <span><strong className="text-danger">{s.incorrect}</strong> wrong</span>
                    <span><strong className="text-ink-2">{s.unattempted}</strong> skipped</span>
                  </p>
                </li>
              ))}
            </ul>
          </section>

          {!personal && <section className="card overflow-hidden" aria-labelledby="peers-heading">
            <h2 id="peers-heading" className="heading px-6 pt-6 text-2xl sm:px-8 sm:pt-8">Compared with other students</h2>
            {peers ? (
              <>
                <p className="px-6 pt-2 text-[15px] leading-7 text-ink-2 sm:px-8">
                  You scored higher than <strong className="text-ink">{peers.beatPercent}%</strong> of the {peers.students} other students who took this mock. Each counts once, by their first attempt.
                </p>
                <table className="mt-5 w-full text-sm">
                  <thead className="bg-surface-2 text-left text-ink-2">
                    <tr><th className="px-6 py-2.5 font-medium sm:pl-8">Measure</th><th className="px-4 py-2.5 font-medium">You</th><th className="px-4 py-2.5 font-medium">Average</th><th className="px-4 py-2.5 font-medium sm:pr-8">Best</th></tr>
                  </thead>
                  <tbody className="tabular-nums">
                    <tr className="border-t border-line"><td className="px-6 py-3.5 text-ink-2 sm:pl-8">Marks</td><td className="px-4 py-3.5 font-semibold">{score}</td><td className="px-4 py-3.5">{peers.average}</td><td className="px-4 py-3.5 sm:pr-8">{peers.best}</td></tr>
                    <tr className="border-t border-line"><td className="px-6 py-3.5 text-ink-2 sm:pl-8">Time taken</td><td className="px-4 py-3.5 font-semibold">{minutes(timeTaken)}</td><td className="px-4 py-3.5">{minutes(peers.averageSeconds)}</td><td className="px-4 py-3.5 sm:pr-8" /></tr>
                  </tbody>
                </table>
              </>
            ) : (
              <p className="px-6 pb-6 pt-2 text-[15px] leading-7 text-ink-2 sm:px-8 sm:pb-8">
                This appears once {MIN_PEERS} other students have taken this mock: the average and best marks, and how many students you beat.
              </p>
            )}
          </section>}
        </div>
      </div>
    </div>
  )
}
