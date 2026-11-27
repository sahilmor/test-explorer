// Sample data and test accounts for LOCAL Supabase only.
// Run: node --env-file=.env.local scripts/seed-local.mjs
import assert from 'node:assert/strict'
import { createClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
assert.match(url, /^http:\/\/(127\.0\.0\.1|localhost)[:/]/, 'Refusing to seed a non-local database')
const db = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })
const ok = ({ data, error }) => { assert.ifError(error); return data }
const add = async (table, row) => ok(await db.from(table).insert(row).select().single())

// Local-only test accounts
const accounts = [
  ['admin@example.test', 'Local-admin-123', 'super_admin', 'Local Admin'],
  ['student@example.test', 'Local-student-123', 'student', 'Local Student'],
]
const existing = ok(await db.auth.admin.listUsers()).users
for (const [email, password, role, name] of accounts) {
  const user = existing.find(u => u.email === email)
    ?? ok(await db.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: name, stream: 'Non-Medical' } })).user
  ok(await db.from('profiles').update({ role }).eq('id', user.id))
}

if (!ok(await db.from('courses').select('id').eq('slug', 'sample-exam')).length) {
  const category = await add('categories', { title: 'Engineering Entrance', description: 'Sample category' })
  const course = await add('courses', { category_id: category.id, title: 'Sample Exam', slug: 'sample-exam', is_published: true })
  const subject = await add('subjects', { course_id: course.id, title: 'Math' })
  const bank = await add('question_banks', { subject_id: subject.id, title: 'Sample bank' })
  const mock = await add('mock_tests', { course_id: course.id, title: 'Sample Mock 1', duration_minutes: 10, total_marks: 12 })
  for (const [i, [text, right, wrong]] of [['2 + 2 = ?', '4', '5'], ['3 x 3 = ?', '9', '6'], ['10 / 2 = ?', '5', '2']].entries()) {
    const q = await add('questions', { question_bank_id: bank.id, text, order_index: i + 1 })
    const correct = await add('question_options', { question_id: q.id, text: right })
    await add('question_options', { question_id: q.id, text: wrong })
    ok(await db.from('question_answer_keys').insert({ question_id: q.id, correct_option_id: correct.id, explanation: `The answer is ${right}.` }))
    ok(await db.from('mock_test_questions').insert({ mock_test_id: mock.id, question_id: q.id }))
  }
  ok(await db.from('exam_rank_predictions').insert({ course_id: course.id, min_score: 0, max_score: 12, approx_rank: '100-200', approx_percentile: '90' }))
}
console.log('Local seed ready')
