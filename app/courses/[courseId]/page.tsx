import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import CourseTabs, { type MockRow } from '@/components/Courses/CourseTabs'
import { signed } from '@/components/exam/format'

export const metadata: Metadata = { title: 'Mock tests' }

export default async function CourseMocksPage({ params }: { params: Promise<{ courseId: string }> }) {
  const supabase = await createClient()
  const { courseId } = await params

  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: course }, { data: mocks }] = await Promise.all([
    supabase.from('courses').select('title, description, categories (id, title)').eq('id', courseId).maybeSingle(),
    supabase
      .from('mock_tests')
      .select('id, title, duration_minutes, marks_correct, marks_incorrect, mock_test_questions(count)')
      .eq('course_id', courseId)
      .is('subject_id', null)
      .is('owner_id', null) // mistakes mocks belong to one student
      .eq('is_active', true)
      .order('created_at'),
  ])
  if (!course) return notFound()

  // Open to everyone; only a signed-in student (or guest) has attempts
  const { data: attempts } = user
    ? await supabase
      .from('exam_attempts')
      .select('id, mock_test_id, status, score, total_marks, completed_at')
      .eq('user_id', user.id)
      .in('mock_test_id', (mocks ?? []).map((m) => m.id))
    : { data: [] }

  const rows: MockRow[] = (mocks ?? []).map((m) => {
    const mine = (attempts ?? []).filter((a) => a.mock_test_id === m.id)
    const done = mine.filter((a) => a.status === 'completed')
    const best = done.reduce<(typeof done)[number] | null>((b, a) => (!b || Number(a.score) > Number(b.score) ? a : b), null)
    const latest = done.sort((a, b) => (a.completed_at < b.completed_at ? 1 : -1))[0]
    return {
      id: m.id,
      title: m.title,
      minutes: m.duration_minutes,
      questions: (m.mock_test_questions as unknown as { count: number }[])?.[0]?.count ?? 0,
      inProgress: mine.some((a) => a.status === 'in_progress'),
      attempts: done.length,
      best: best ? `${Number(best.score)} / ${Number(best.total_marks)}` : null,
      latestAttemptId: latest?.id ?? null,
    }
  })
  rows.sort((a, b) => a.questions - b.questions) // quick tests first, the easiest start
  const category = course.categories as unknown as { id: string; title: string } | null
  // The facts describe the full paper, so take the longest mock rather than the quick test
  const longest = rows.reduce<MockRow | null>((a, r) => (!a || r.questions > a.questions ? r : a), null)
  const first = mocks?.find((m) => m.id === longest?.id)

  const attempted = rows.filter((r) => r.attempts > 0).length
  const facts = first ? [
    ['Questions', String(longest?.questions ?? 0)],
    ['Duration', `${first.duration_minutes} min`],
    ['Marking', `${signed(Number(first.marks_correct))} / ${signed(Number(first.marks_incorrect))}`],
    ['Your progress', `${attempted} of ${rows.length} taken`],
  ] : []

  return (
    <div className="pb-16">
      <section className="bg-deep text-deep-ink">
        <div className="page pb-20 pt-8 sm:pt-10">
          <nav aria-label="Breadcrumb" className="text-sm text-deep-ink-2">
            <Link href="/categories" className="hover:text-deep-ink">Exams</Link>
            {category && <> <span aria-hidden="true">/</span> <Link href={`/categories/${category.id}`} className="hover:text-deep-ink">{category.title}</Link></>}
          </nav>
          <h1 className="display mt-8 text-5xl text-deep-ink sm:text-6xl">{course.title}</h1>
          {course.description && <p className="mt-5 max-w-2xl text-lg leading-8 text-deep-ink-2">{course.description}</p>}
          {facts.length > 0 && (
            <dl className="mt-8 grid max-w-3xl grid-cols-2 gap-px overflow-hidden rounded-lg bg-deep-ink/15 sm:grid-cols-4">
              {facts.map(([label, value]) => (
                <div key={label} className="bg-deep-2 px-4 py-4">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-deep-ink-2">{label}</dt>
                  <dd className="mt-1.5 font-serif text-xl font-semibold tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      <section className="page -mt-10" aria-labelledby="mocks-heading">
        <h2 id="mocks-heading" className="sr-only">Mock tests</h2>
        <CourseTabs mocks={rows} />
      </section>
    </div>
  )
}
