import Link from 'next/link'
import type { ConfidenceReport, TimeReport } from '@/lib/strategy'
import { signed } from '@/components/exam/format'

const mmss = (s: number) => `${Math.floor(s / 60)}m ${String(Math.round(s % 60)).padStart(2, '0')}s`
const pct = (x: number) => `${Math.round(x * 100)}%`
const LEVELS = [
  { key: 'sure', label: 'Sure' },
  { key: 'half', label: '50-50' },
  { key: 'guess', label: 'Guess' },
  { key: 'untagged', label: 'Not tagged' },
] as const

function Advice({ tone, children }: { tone: 'good' | 'bad' | 'note'; children: React.ReactNode }) {
  const bar = tone === 'good' ? 'border-brand' : tone === 'bad' ? 'border-danger' : 'border-flag'
  return <p className={`border-l-2 ${bar} pl-3 text-[15px] leading-7 text-ink-2`}>{children}</p>
}

export function ConfidencePanel({ report, attemptId }: { report: ConfidenceReport; attemptId: string }) {
  const { levels, breakEven } = report
  return (
    <section className="card p-6 sm:p-8" aria-labelledby="confidence-heading">
      <p className="eyebrow">Exam strategy</p>
      <h2 id="confidence-heading" className="heading mt-2 text-2xl">How sure you were</h2>
      {report.tagged === 0 ? (
        <p className="mt-4 text-[15px] leading-7 text-ink-2">
          You did not tag how sure you were. In your next mock, tap <strong>Sure</strong>, <strong>50-50</strong> or <strong>Guess</strong> after
          answering, and this shows which of your bets paid off.
        </p>
      ) : (
        <>
          <table className="mt-5 w-full text-sm">
            <thead className="text-left text-ink-3">
              <tr className="border-b border-line">
                <th className="py-2 pr-3 font-medium">You marked</th>
                <th className="py-2 pr-3 font-medium">Answered</th>
                <th className="py-2 pr-3 font-medium">Right</th>
                <th className="py-2 font-medium text-right">Marks</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {LEVELS.filter(({ key }) => levels[key].answered > 0).map(({ key, label }) => (
                <tr key={key} className="border-b border-line last:border-0">
                  <td className="py-2.5 pr-3 font-medium">{label}</td>
                  <td className="py-2.5 pr-3">{levels[key].answered}</td>
                  <td className="py-2.5 pr-3">{pct(levels[key].accuracy)}</td>
                  <td className={`py-2.5 text-right font-semibold ${levels[key].net < 0 ? 'text-danger' : 'text-brand'}`}>{signed(levels[key].net)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-5 space-y-3">
            {report.guessAdvice === 'keep' && (
              <Advice tone="good">Your guesses were right {pct(levels.guess.accuracy)} of the time and earned {signed(levels.guess.net)}. Keep guessing when you can rule out an option.</Advice>
            )}
            {report.guessAdvice === 'stop' && (
              <Advice tone="bad">Your guesses were right {pct(levels.guess.accuracy)} of the time and cost you {Math.abs(levels.guess.net)} marks. Skip a question unless you can rule out at least one option.</Advice>
            )}
            {report.halfAdvice === 'keep' && (
              <Advice tone="good">Your 50-50 calls were right {pct(levels.half.accuracy)} of the time. Answer those, they pay.</Advice>
            )}
            {report.halfAdvice === 'stop' && (
              <Advice tone="bad">Your 50-50 calls were right only {pct(levels.half.accuracy)} of the time. Slow down on those and check the option you are unsure about.</Advice>
            )}
            {report.sureWrong.length > 0 && (
              <Advice tone="note">
                {report.sureWrong.length} {report.sureWrong.length === 1 ? 'answer' : 'answers'} you were sure of {report.sureWrong.length === 1 ? 'was' : 'were'} wrong.
                Those point to topics to revise. <Link href={`/mocktest/attempt/${attemptId}/review`} className="link">Review them</Link>
              </Advice>
            )}
            <p className="text-xs leading-5 text-ink-3">With this marking, a guess pays off when it is right more than {pct(breakEven)} of the time.</p>
          </div>
        </>
      )}
    </section>
  )
}

export function TimePanel({ report, timeTaken }: { report: TimeReport; timeTaken: number }) {
  const longest = Math.max(1, ...report.subjects.map((s) => s.seconds))
  const mins = Math.max(1, Math.round(timeTaken / 60))
  return (
    <section className="card p-6 sm:p-8" aria-labelledby="time-heading">
      <p className="eyebrow">Exam strategy</p>
      <h2 id="time-heading" className="heading mt-2 text-2xl">How you spent your {mins === 1 ? 'minute' : `${mins} minutes`}</h2>
      {!report.hasData ? (
        <p className="mt-4 text-[15px] leading-7 text-ink-2">Time per question is recorded for tests taken from now on. Take a mock to see where your minutes go.</p>
      ) : (
        <>
          <ul className="mt-5 space-y-4">
            {report.subjects.map((s) => (
              <li key={s.subject}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="font-semibold">{s.subject}</span>
                  <span className="tabular-nums text-ink-2">
                    {s.seconds > 0 ? <>{mmss(s.seconds)} <span className="text-ink-3">for</span> {signed(s.marks)} marks</> : <span className="text-ink-3">Not reached</span>}
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
                  <div className="h-full rounded-full bg-ink-3" style={{ width: `${(s.seconds / longest) * 100}%` }} />
                </div>
                <p className="mt-1 text-xs tabular-nums text-ink-3">
                  {s.correct} right, {s.wrong} wrong, {s.skipped} skipped{s.opened < s.questions ? `, ${s.questions - s.opened} never opened` : ''}
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-6 space-y-3">
            {report.order.length > 1 && <Advice tone="note">You worked through the paper in this order: {report.order.join(', ')}.</Advice>}
            {report.sinks.length > 0 && (
              <Advice tone="bad">
                Most time on questions that scored nothing:{' '}
                {report.sinks.map((s, i) => (
                  <span key={s.id}>{i > 0 && '; '}Q{s.number} {s.subject}, {mmss(s.seconds)} ({s.outcome === 'wrong' ? 'wrong' : 'skipped'})</span>
                ))}
                . Move on sooner when a question stalls you.
              </Advice>
            )}
            {report.unopened > 0 && <Advice tone="bad">You never opened {report.unopened} {report.unopened === 1 ? 'question' : 'questions'}. Some of those may have been quick marks.</Advice>}
            {report.suggestedOrder.length > 1 && (
              <Advice tone="good">Next time, try this order: {report.suggestedOrder.join(', ')}. It starts with the subject that gave you the most marks per minute.</Advice>
            )}
          </div>
        </>
      )}
    </section>
  )
}
