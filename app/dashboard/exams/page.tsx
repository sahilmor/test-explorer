import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import TrendChart from '@/components/results/trend-chart'
import { formatDate } from '@/lib/dates'
import StartMistakesMock from '@/components/results/start-mistakes-mock'

export const metadata: Metadata = { title: 'My attempts' }

export default async function MyAttemptsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return redirect('/login?next=/dashboard/exams')

  const [{ data: attempts }, { data: cards }] = await Promise.all([
    supabase
      .from('exam_attempts')
      .select('id, status, score, total_marks, percentage, completed_at, mock_test_id, mock_tests (title, owner_id)')
      .eq('user_id', user.id)
      .order('started_at', { ascending: false }),
    supabase.from('mistake_cards').select('reason, mastered_at').eq('user_id', user.id),
  ])

  const open = (attempts ?? []).filter((a) => a.status === 'in_progress')
  const doneAll = (attempts ?? []).filter((a) => a.status === 'completed')
  const mockOf = (a: { mock_tests: unknown }) => a.mock_tests as { title?: string; owner_id?: string | null } | null
  const title = (a: { mock_tests: unknown }) => mockOf(a)?.title ?? 'Mock test'
  const isMistakes = (a: { mock_tests: unknown }) => !!mockOf(a)?.owner_id
  // Progress numbers and the trend use full mocks only; mistakes mocks are hard on purpose
  const done = doneAll.filter((a) => !isMistakes(a))
  const pct = (a: { percentage: number | null }) => Number(a.percentage ?? 0)
  const toFix = (cards ?? []).filter((c) => !c.mastered_at)
  const fixed = (cards ?? []).length - toFix.length

  const summary = done.length
    ? [
        ['Tests taken', String(done.length)],
        ['Best', `${Math.round(Math.max(...done.map(pct)))}%`],
        ['Average', `${Math.round(done.reduce((s, a) => s + pct(a), 0) / done.length)}%`],
        ['Latest', `${Math.round(pct(done[0]))}%`],
      ]
    : []
  const trend = [...done].reverse().map((a) => ({ label: formatDate(a.completed_at!, { day: 'numeric', month: 'short' }), value: pct(a) }))

  return (
    <div className="pb-16">
      <section className="border-b border-line bg-surface">
        <div className="page py-10 sm:py-14">
          <p className="eyebrow">My attempts</p>
          <h1 className="display mt-3 text-4xl sm:text-5xl">Your progress</h1>
          {summary.length > 0 ? (
            <dl className="mt-8 grid grid-cols-2 gap-y-6 sm:grid-cols-4 sm:divide-x sm:divide-line">
              {summary.map(([label, value]) => (
                <div key={label} className="sm:px-6 sm:first:pl-0">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-3">{label}</dt>
                  <dd className="mt-1.5 font-serif text-4xl font-semibold tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-3 max-w-xl text-lg text-ink-2">Take a mock and your scores, trend and answer reviews will build up here.</p>
          )}
        </div>
      </section>

      <div className="page space-y-10 pt-10">
        {open.length > 0 && (
          <section aria-labelledby="open-heading">
            <h2 id="open-heading" className="heading text-2xl">Still running</h2>
            <ul className="mt-4 space-y-2">
              {open.map((a) => (
                <li key={a.id} className="flex items-center gap-4 rounded-lg border-[1.5px] border-flag bg-flag-soft p-4">
                  <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-flag" />
                  <p className="min-w-0 flex-1 font-semibold">{title(a)}</p>
                  <Link href={`/mocktest/${a.mock_test_id}`} className="btn btn-primary btn-sm">Resume</Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {(cards ?? []).length > 0 && (
          <section className="card flex flex-wrap items-center gap-6 border-l-4 border-l-marigold p-6 sm:p-8" aria-labelledby="deck-heading">
            <div className="min-w-0 flex-1">
              <h2 id="deck-heading" className="heading text-2xl">Your mistakes deck</h2>
              <p className="mt-2 max-w-xl text-[15px] leading-7 text-ink-2">
                Questions you got wrong or guessed right. A mistakes mock retests them, up to 20 at a time, and each one leaves the deck once you get it right twice in a row.
              </p>
            </div>
            <dl className="flex gap-8 tabular-nums">
              <div><dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-3">To fix</dt><dd className="font-serif text-4xl font-semibold">{toFix.length}</dd></div>
              <div><dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-3">Fixed</dt><dd className="font-serif text-4xl font-semibold text-brand">{fixed}</dd></div>
            </dl>
            {toFix.length > 0 && <StartMistakesMock className="btn btn-primary btn-lg" />}
          </section>
        )}

        {trend.length >= 2 && (
          <section className="card p-6 sm:p-8" aria-labelledby="trend-heading">
            <h2 id="trend-heading" className="heading text-2xl">Score trend</h2>
            <p className="mt-1 text-sm text-ink-3">Percentage of maximum marks, oldest first.</p>
            <div className="mt-6"><TrendChart points={trend} /></div>
          </section>
        )}

        <section aria-labelledby="done-heading">
          <h2 id="done-heading" className="heading text-2xl">Completed tests</h2>
          {doneAll.length === 0 ? (
            <div className="card mt-4 p-10 text-center">
              <p className="font-serif text-2xl font-semibold">No completed tests yet</p>
              <p className="mt-2 text-ink-2">Your first result will appear here.</p>
              <Link href="/categories" className="btn btn-primary mt-6">Take your first mock</Link>
            </div>
          ) : (
            <ul className="card mt-4 divide-y divide-line">
              {doneAll.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 p-5">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{title(a)}{isMistakes(a) && <span className="tag ml-2 align-middle">Mistakes mock</span>}</p>
                    <p className="mt-0.5 text-sm text-ink-3">{formatDate(a.completed_at!, { dateStyle: 'medium' })}</p>
                  </div>
                  <div className="w-40">
                    <p className="text-right font-serif text-xl font-semibold tabular-nums">{Number(a.score)}<span className="text-sm font-normal text-ink-3"> / {Number(a.total_marks)}</span></p>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
                      <div className="h-full rounded-full bg-brand" style={{ width: `${Math.max(0, pct(a))}%` }} />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/mocktest/attempt/${a.id}/result`} className="btn btn-secondary btn-sm">Result</Link>
                    <Link href={`/mocktest/attempt/${a.id}/review`} className="btn btn-ghost btn-sm">Review</Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
