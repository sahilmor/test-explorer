import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Exams' }

// Profile stream to the category keyword that suits it
const STREAM_KEYWORDS: Record<string, string> = {
  'Non-Medical': 'Engineering',
  Medical: 'Medical',
  Commerce: 'Management',
  'Arts/Humanities': 'Law',
}

export default async function CategoriesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Open to everyone; a signed-in student's stream puts the matching category first
  const [{ data: profile }, { data: categories }] = await Promise.all([
    user ? supabase.from('profiles').select('stream').eq('id', user.id).single() : Promise.resolve({ data: null }),
    supabase.from('categories').select('id, title, description, courses (id, title, description, is_published, mock_tests (count))').is('courses.mock_tests.owner_id', null).order('order_index'),
  ])

  // Every category is shown; the one matching the student's stream comes first
  const keyword = STREAM_KEYWORDS[profile?.stream ?? '']?.toLowerCase()
  const sorted = [...(categories ?? [])]
    .map((c) => ({ ...c, courses: (c.courses ?? []).filter((x) => x.is_published) }))
    .sort((a, b) => Number(!!keyword && b.title.toLowerCase().includes(keyword)) - Number(!!keyword && a.title.toLowerCase().includes(keyword)))

  const mockCount = (exam: { mock_tests?: unknown }) => (exam.mock_tests as { count: number }[] | undefined)?.[0]?.count ?? 0

  return (
    <div className="pb-16">
      <section className="border-b border-line bg-surface">
        <div className="page py-10 sm:py-14">
          <p className="eyebrow">Exams</p>
          <h1 className="display mt-3 text-4xl sm:text-5xl">Choose your <em className="font-medium text-brand">exam</em></h1>
          <p className="mt-4 max-w-2xl text-lg text-ink-2">Every mock follows the exam&apos;s pattern, timing and marking, and is scored the moment you submit. Free for every student, and no account needed to start.</p>
        </div>
      </section>

      <div className="page space-y-12 pt-10">
        {sorted.map((category) => {
          const match = !!keyword && category.title.toLowerCase().includes(keyword)
          return (
            <section key={category.id} aria-labelledby={`cat-${category.id}`}>
              <div className="flex flex-wrap items-center gap-3">
                <h2 id={`cat-${category.id}`} className="heading text-2xl">{category.title}</h2>
                {match && <span className="tag border-brand bg-brand-soft text-brand-strong">Matches your stream</span>}
              </div>
              {category.description && <p className="mt-1 text-ink-3">{category.description}</p>}
              {category.courses.length === 0 ? (
                <p className="mt-4 text-sm text-ink-3">No exams in this category yet.</p>
              ) : (
                <ul className="mt-5 space-y-3">
                  {category.courses.map((exam) => (
                    <li key={exam.id}>
                      <Link href={`/courses/${exam.id}`} className="card flex flex-col gap-4 p-5 hover:border-brand sm:flex-row sm:items-center sm:p-6">
                        <div className="min-w-0 flex-1">
                          <p className="font-serif text-2xl font-semibold">{exam.title}</p>
                          {exam.description && <p className="mt-1.5 line-clamp-2 text-ink-2">{exam.description}</p>}
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <span className="tag">{mockCount(exam)} {mockCount(exam) === 1 ? 'mock' : 'mocks'}</span>
                          <span className="btn btn-primary">View mocks</span>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )
        })}
        {sorted.length === 0 && <p className="card p-10 text-center text-ink-2">Exams will appear here soon.</p>}
      </div>
    </div>
  )
}
