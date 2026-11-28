import Link from 'next/link'

interface Category {
  id: string
  title: string
  description?: string | null
}

export default function CategoryGrid({ categories }: { categories: Category[] | null }) {
  if (!categories?.length) return <p className="text-ink-2">Exams will appear here soon.</p>

  return (
    <ul className="space-y-3">
      {categories.map((cat) => (
        <li key={cat.id}>
          <Link href={`/categories/${cat.id}`} className="card flex items-center gap-5 p-5 hover:border-brand sm:p-6">
            <div className="min-w-0 flex-1">
              <p className="font-serif text-2xl font-semibold">{cat.title}</p>
              {cat.description && <p className="mt-1 text-ink-2">{cat.description}</p>}
            </div>
            <span className="btn btn-secondary shrink-0">See exams</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
