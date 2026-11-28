import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export default async function CategoryExamsPage({ params }: { params: Promise<{ categoryId: string }> }) {
  const supabase = await createClient()
  const { categoryId } = await params

  const { data: category } = await supabase
    .from('categories')
    .select('title, description, courses (id, title, description, is_published)')
    .eq('id', categoryId)
    .maybeSingle()
  if (!category) return notFound()
  const exams = (category.courses ?? []).filter((c) => c.is_published)

  return (
    <div className="page py-10 sm:py-14">
      <nav aria-label="Breadcrumb" className="text-sm text-ink-3">
        <Link href="/categories" className="hover:text-ink">Exams</Link> <span aria-hidden="true">/</span> <span className="text-ink-2">{category.title}</span>
      </nav>
      <h1 className="heading mt-4 text-3xl sm:text-4xl">{category.title}</h1>
      {category.description && <p className="mt-3 max-w-2xl text-ink-2">{category.description}</p>}

      <ul className="mt-8 divide-y divide-line border-y border-line">
        {exams.map((exam) => (
          <li key={exam.id}>
            <Link href={`/courses/${exam.id}`} className="flex items-center gap-4 py-4 hover:bg-surface-2 sm:px-2">
              <div className="min-w-0 flex-1">
                <p className="font-serif text-xl font-semibold">{exam.title}</p>
                {exam.description && <p className="mt-1 line-clamp-2 text-sm text-ink-2">{exam.description}</p>}
              </div>
              <span className="btn btn-secondary btn-sm shrink-0">View mocks</span>
            </Link>
          </li>
        ))}
      </ul>
      {exams.length === 0 && <p className="mt-6 text-ink-3">No exams in this category yet.</p>}
    </div>
  )
}
