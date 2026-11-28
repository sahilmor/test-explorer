'use client'

import Link from 'next/link'

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="page grid min-h-[60vh] place-items-center py-16 text-center">
      <div>
        <p className="eyebrow">Something went wrong</p>
        <h1 className="heading mt-2 text-4xl">We could not load this page</h1>
        <p className="mt-3 text-ink-2">Check your connection and try again. Answers already saved in a test are safe.</p>
        <div className="mt-8 flex justify-center gap-3">
          <button type="button" onClick={reset} className="btn btn-primary">Try again</button>
          <Link href="/" className="btn btn-secondary">Go home</Link>
        </div>
      </div>
    </div>
  )
}
