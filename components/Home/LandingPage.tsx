import Image from 'next/image'
import Link from 'next/link'
import HeroMain from '@/components/landing/hero-main'
import Faq from '@/components/landing/faq'
import CategoryGrid from '../categories/category-grid'
import OmrRow from '@/components/layout/omr-row'
import { SectionBar } from '@/components/exam/SectionBar'
import { createClient, getCurrentUser } from '@/lib/supabase/server'

const NEET_SECTIONS = ['Physics', 'Chemistry', 'Botany', 'Zoology'].map((subject, i) => ({ subject, start: i * 45, end: i * 45 + 44 }))

const receipt = [
  ['130 correct', '× +4', '+520'],
  ['30 wrong', '× −1', '−30'],
  ['20 left blank', '× 0', '0'],
]

const steps = [
  ['Pick a mock', 'Choose your exam and one of its full-length mocks.'],
  ['Begin when ready', 'Read the instructions, then press Begin. The timer starts then, not before.'],
  ['Answer in any order', 'Switch subjects, mark questions to revisit and clear answers. Every answer saves as you pick it.'],
  ['See your result', 'Submit, or let the timer finish. Your score, subject breakdown and answer review open straight away.'],
]

const resultPoints = [
  'Your score, and how many marks wrong answers cost you',
  'Marks, correct, wrong and skipped for each subject',
  'An estimated rank where marks-versus-rank data is available',
  'Every question with your answer, the right answer and an explanation',
]

export default async function LandingPage() {
  const supabase = await createClient()
  const [user, { data: categories }] = await Promise.all([
    getCurrentUser(),
    supabase.from('categories').select('id, title, description').order('order_index'),
  ])

  return (
    <>
      <HeroMain signedIn={!!user} />

      <section id="paper" className="scroll-mt-20 border-b border-line bg-surface" aria-labelledby="paper-heading">
        <div className="page grid gap-14 py-16 sm:py-24 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="eyebrow">The paper</p>
            <h2 id="paper-heading" className="display mt-4 text-4xl sm:text-5xl">180 questions, four subjects, <em className="font-medium text-brand">three hours</em>.</h2>
            <p className="mt-5 max-w-xl text-lg leading-8 text-ink-2">
              Every NEET question has four options and one right answer. Our mocks keep the same split and order, so you practise pacing across the whole paper, not just one subject.
            </p>
            <div className="mt-10 max-w-xl"><SectionBar sections={NEET_SECTIONS} total={180} /></div>
          </div>

          <aside className="card self-start p-6 sm:p-8" aria-labelledby="receipt-heading">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-3">Worked example</p>
            <h3 id="receipt-heading" className="heading mt-1 text-2xl">How marking adds up</h3>
            <table className="mt-6 w-full text-[15px]">
              <tbody className="tabular-nums">
                {receipt.map(([what, rate, total]) => (
                  <tr key={what} className="border-b border-dashed border-line-strong">
                    <td className="py-3 text-ink-2">{what}</td>
                    <td className="py-3 text-ink-3">{rate}</td>
                    <td className="py-3 text-right font-semibold">{total}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row" colSpan={2} className="pt-4 text-left font-serif text-lg font-semibold">Score</th>
                  <td className="pt-4 text-right font-serif text-3xl font-semibold tabular-nums text-brand">490<span className="text-base font-normal text-ink-3"> / 720</span></td>
                </tr>
              </tfoot>
            </table>
            <p className="mt-5 border-l-2 border-flag pl-3 text-sm leading-6 text-ink-2">A wrong guess costs a mark. Your result shows exactly how many marks guessing cost you.</p>
          </aside>
        </div>
      </section>

      <section className="page py-16 sm:py-24" aria-labelledby="how-heading">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.5fr]">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <p className="eyebrow">How it works</p>
            <h2 id="how-heading" className="display mt-4 text-4xl sm:text-5xl">One mock, start to <em className="font-medium text-brand">finish</em>.</h2>
            <div className="mt-8"><OmrRow marked={1} label="Q. Ready?" /></div>
          </div>
          <ol>
            {steps.map(([title, text], i) => (
              <li key={title} className="grid grid-cols-[4.5rem_1fr] gap-4 border-t border-line py-8 last:border-b">
                <span className="font-serif text-5xl font-semibold leading-none text-brand/80 tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className="font-serif text-2xl font-semibold">{title}</h3>
                  <p className="mt-2 max-w-lg leading-7 text-ink-2">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-deep text-deep-ink" aria-labelledby="result-heading">
        <div className="page grid items-center gap-14 py-16 sm:py-24 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <p className="eyebrow text-marigold">After you submit</p>
            <h2 id="result-heading" className="display mt-4 text-4xl text-deep-ink sm:text-5xl">Know exactly where the <em className="font-medium text-marigold">marks</em> went.</h2>
            <ul className="mt-8 space-y-4">
              {resultPoints.map((p) => (
                <li key={p} className="flex gap-4 text-lg leading-7 text-deep-ink-2">
                  <span aria-hidden="true" className="mt-3.5 h-px w-6 shrink-0 bg-marigold" />
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <figure>
            <div className="relative">
              <div aria-hidden="true" className="absolute inset-0 -translate-x-3 translate-y-3 rounded-lg bg-marigold sm:-translate-x-5 sm:translate-y-5" />
              <div className="relative overflow-hidden rounded-lg border border-deep-ink/20 bg-paper">
                <Image src="/screens/result-screen.png" alt="A result page with the score, where the marks went and the subject breakdown" width={800} height={500} className="h-auto w-full" />
              </div>
            </div>
            <figcaption className="mt-9 text-sm text-deep-ink-2">A result page after a sample mock.</figcaption>
          </figure>
        </div>
      </section>

      <section className="page py-16 sm:py-24" aria-labelledby="exams-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Exams</p>
            <h2 id="exams-heading" className="display mt-4 text-4xl sm:text-5xl">Choose what you are preparing for.</h2>
          </div>
          <Link href="/categories" className="link">All exams</Link>
        </div>
        <div className="mt-10"><CategoryGrid categories={categories} /></div>
      </section>

      <div className="border-t border-line bg-surface"><Faq /></div>

      <section className="page py-16 sm:py-24">
        <div className="card flex flex-col items-start justify-between gap-8 p-8 sm:p-12 md:flex-row md:items-center">
          <div>
            <h2 className="display text-4xl sm:text-5xl">Ready for your first mock?</h2>
            <p className="mt-3 text-lg text-ink-2">Free while we launch. Create an account in under a minute.</p>
          </div>
          <div className="flex flex-col items-start gap-5 md:items-end">
            <Link href={user ? '/categories' : '/signup'} className="btn btn-primary btn-lg px-8">Start a free mock</Link>
            <OmrRow marked={0} />
          </div>
        </div>
      </section>
    </>
  )
}
