import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="page grid min-h-[60vh] place-items-center py-16 text-center">
      <div>
        <p className="eyebrow">Error 404</p>
        <h1 className="heading mt-2 text-4xl">This page does not exist</h1>
        <p className="mt-3 text-ink-2">The link may be old, or the page may have moved.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/" className="btn btn-primary">Go home</Link>
          <Link href="/categories" className="btn btn-secondary">Browse exams</Link>
        </div>
      </div>
    </div>
  )
}
