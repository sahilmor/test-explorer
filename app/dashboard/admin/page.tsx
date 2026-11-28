import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { pilotCounts } from '@/lib/pilot'

export default async function AdminOverviewPage() {
  const supabase = await createClient()
  const count = { count: 'exact', head: true } as const

  const [students, categories, mocks, attempts, unread, attemptRows] = await Promise.all([
    supabase.from('profiles').select('id', count).eq('role', 'student'),
    supabase.from('categories').select('id', count),
    supabase.from('mock_tests').select('id', count).is('subject_id', null).is('owner_id', null),
    supabase.from('exam_attempts').select('id', count).eq('status', 'completed'),
    supabase.from('contact_messages').select('id', count).eq('status', 'unread'),
    // ponytail: reads every attempt (Supabase caps at 1000 rows); move to a SQL view after the pilot
    supabase.from('exam_attempts').select('user_id, status, started_at').limit(1000),
  ])
  const pilot = pilotCounts(attemptRows.data ?? [])

  const rows = [
    { label: 'Students', value: students.count },
    { label: 'Started a mock', value: pilot.started },
    { label: 'Finished a mock', value: pilot.finished },
    { label: 'Came back another day', value: pilot.returned },
    { label: 'Exam categories', value: categories.count, href: '/dashboard/admin/manage-content' },
    { label: 'Mock tests', value: mocks.count, href: '/dashboard/admin/mocktest' },
    { label: 'Completed attempts', value: attempts.count },
    { label: 'Unread messages', value: unread.count, href: '/dashboard/admin/messages' },
  ]

  return (
    <div className="max-w-2xl">
      <h1 className="mb-6 text-3xl font-bold">Overview</h1>
      <dl className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white dark:divide-white/10 dark:border-white/10 dark:bg-gray-900">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between px-5 py-4">
            <dt>{row.href ? <Link href={row.href} className="underline underline-offset-4">{row.label}</Link> : row.label}</dt>
            <dd className="text-xl font-semibold tabular-nums">{row.value ?? 0}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
