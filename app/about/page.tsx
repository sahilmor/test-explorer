import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'About' }

const principles = [
  ['Exam-day conditions', 'Mocks keep the real number of questions, time limit and marking, so practice scores mean something.'],
  ['Nothing lost', 'Answers save as you pick them. A dropped connection or a reload does not cost you a test.'],
  ['Honest feedback', 'You see every question you got wrong and why. Rank figures are labelled as estimates.'],
]

export default function AboutPage() {
  return (
    <div className="page py-12 sm:py-16">
      <p className="eyebrow">About</p>
      <h1 className="heading mt-2 max-w-3xl text-4xl sm:text-5xl">Mock tests built for the pressure of a competitive exam</h1>
      <p className="mt-6 max-w-2xl text-lg leading-8 text-ink-2">
        Test Explorer gives students full-length mock tests that feel like the real paper, then shows them exactly where their marks went. We are starting with NEET UG and adding more exams as we go.
      </p>

      <h2 className="heading mt-16 text-2xl">What we care about</h2>
      <dl className="mt-6 max-w-3xl divide-y divide-line border-y border-line">
        {principles.map(([title, text]) => (
          <div key={title} className="grid gap-2 py-6 sm:grid-cols-[14rem_1fr]">
            <dt className="font-semibold">{title}</dt>
            <dd className="leading-7 text-ink-2">{text}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-12 text-ink-2">
        Questions or ideas? <Link href="/contact" className="link">Get in touch</Link>.
      </p>
    </div>
  )
}
