import Link from 'next/link'

export interface MockRow {
  id: string
  title: string
  minutes: number
  questions: number
  inProgress: boolean
  attempts: number
  best: string | null
  latestAttemptId: string | null
}

export default function CourseTabs({ mocks }: { mocks: MockRow[] }) {
  if (mocks.length === 0) {
    return <p className="card p-10 text-center text-ink-2">Mock tests for this exam are on the way.</p>
  }

  return (
    <ol className="card divide-y divide-line">
      {mocks.map((mock, i) => {
        const status = mock.inProgress ? 'In progress' : mock.attempts > 0 ? `Taken ${mock.attempts}×` : 'Not started'
        return (
          <li key={mock.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
            <span aria-hidden="true" className={`bubble h-11 w-11 font-serif text-base ${mock.attempts > 0 ? 'bubble-filled' : 'border-line-strong text-ink-2'}`}>{i + 1}</span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-serif text-xl font-semibold">{mock.title}</h3>
                <span className={`tag ${mock.inProgress ? 'border-flag bg-flag-soft text-flag' : ''}`}>{status}</span>
              </div>
              <p className="mt-1 text-sm text-ink-3">
                {mock.questions} questions &middot; {mock.minutes} minutes
                {mock.best && <> &middot; Best score <strong className="font-semibold text-ink">{mock.best}</strong></>}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {mock.latestAttemptId && !mock.inProgress && (
                <Link href={`/mocktest/attempt/${mock.latestAttemptId}/result`} className="btn btn-ghost">Last result</Link>
              )}
              <Link href={`/mocktest/${mock.id}`} className={`btn ${mock.inProgress || mock.attempts === 0 ? 'btn-primary' : 'btn-secondary'}`}>
                {mock.inProgress ? 'Resume' : mock.attempts > 0 ? 'Retake' : 'Start test'}
              </Link>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
