// Checks database access rules against LOCAL Supabase only.
// Run: node --env-file=.env.local scripts/check-access.mjs
import assert from 'node:assert/strict'
import { createClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
assert.match(url, /^http:\/\/(127\.0\.0\.1|localhost)[:/]/, 'Refusing to run against a non-local database')
const options = { auth: { persistSession: false, autoRefreshToken: false } }
const service = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY, options)
const anon = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, options)
const ok = ({ data, error }) => { assert.ifError(error); return data }
const created = { users: [], category: null }

async function user(name, metadata = {}) {
  const email = `${name}-${crypto.randomUUID()}@example.test`, password = crypto.randomUUID()
  const { user } = ok(await service.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: name, ...metadata } }))
  created.users.push(user.id)
  const client = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, options)
  ok(await client.auth.signInWithPassword({ email, password }))
  return { id: user.id, client }
}

try {
  const admin = await user('admin')
  ok(await service.from('profiles').update({ role: 'super_admin' }).eq('id', admin.id))
  const a = await user('student-a', { role: 'super_admin' })
  const b = await user('student-b')

  // Signup data cannot grant admin, and students cannot promote themselves
  assert.equal(ok(await a.client.from('profiles').select('role').eq('id', a.id).single()).role, 'student')
  assert.ok((await a.client.from('profiles').update({ role: 'super_admin' }).eq('id', a.id)).error)

  // Admin builds content
  const add = async (table, row) => ok(await admin.client.from(table).insert(row).select().single())
  const category = await add('categories', { title: 'Check' })
  created.category = category.id
  const course = await add('courses', { category_id: category.id, title: 'Check exam', is_published: true })
  created.course = course.id
  const subject = await add('subjects', { course_id: course.id, title: 'Physics' })
  const bank = await add('question_banks', { subject_id: subject.id, title: 'Bank' })
  const question = await add('questions', { question_bank_id: bank.id, text: 'Q?' })
  const right = await add('question_options', { question_id: question.id, text: 'right' })
  await add('question_options', { question_id: question.id, text: 'wrong' })
  ok(await admin.client.from('question_answer_keys').insert({ question_id: question.id, correct_option_id: right.id, explanation: 'why' }))
  const mock = await add('mock_tests', { course_id: course.id, title: 'Mock', duration_minutes: 30, total_marks: 4 })
  ok(await admin.client.from('mock_test_questions').insert({ mock_test_id: mock.id, question_id: question.id }))

  // Public browsing works without login; questions do not
  assert.equal(ok(await anon.from('courses').select('id').eq('id', course.id)).length, 1)
  assert.ok((await anon.from('questions').select('id')).error)

  // Student sees the test (same query shape as the test page) but never the key
  const shown = ok(await a.client.from('questions')
    .select('id, text, direction, options:question_options!question_options_question_id_fkey (id, text), mock_test_questions!inner(mock_test_id)')
    .eq('mock_test_questions.mock_test_id', mock.id))
  assert.equal(shown[0].options.length, 2)
  assert.equal(ok(await a.client.from('question_answer_keys').select('*')).length, 0)
  assert.ok((await a.client.from('questions').insert({ question_bank_id: bank.id, text: 'x' })).error)

  // Attempts: start your own, save answers, nothing else
  assert.ok((await a.client.from('exam_attempts').insert({ user_id: b.id, mock_test_id: mock.id })).error)
  assert.ok((await a.client.from('exam_attempts').insert({ user_id: a.id, mock_test_id: mock.id, score: 999 })).error)
  const attempt = ok(await a.client.from('exam_attempts').insert({ user_id: a.id, mock_test_id: mock.id }).select().single())
  assert.equal(attempt.duration_minutes, 30)
  ok(await a.client.from('exam_attempts').update({ answers: { [question.id]: right.id } }).eq('id', attempt.id))
  for (const change of [{ score: 999 }, { status: 'completed' }, { started_at: new Date().toISOString() }]) {
    assert.ok((await a.client.from('exam_attempts').update(change).eq('id', attempt.id)).error, JSON.stringify(change))
  }
  assert.equal(ok(await b.client.from('exam_attempts').select('id').eq('id', attempt.id)).length, 0)

  // Server (service role) can read the key with the query the app uses
  const keyed = ok(await service.from('mock_test_questions').select(`question:questions (
      id, text, question_bank:question_banks (subject:subjects (title)),
      options:question_options!question_options_question_id_fkey (id, text),
      key:question_answer_keys (correct_option_id, explanation))`).eq('mock_test_id', mock.id))
  const key = [keyed[0].question.key].flat()[0]
  assert.equal(key.correct_option_id, right.id)

  // After the deadline (plus grace) saves are ignored; just inside it they work
  const startedSecondsAgo = (s) => service.from('exam_attempts').update({ started_at: new Date(Date.now() - s * 1000).toISOString() }).eq('id', attempt.id)
  for (const [age, expected] of [[30 * 60 + 15, 1], [30 * 60 + 60, 0]]) {
    ok(await startedSecondsAgo(age))
    assert.equal(ok(await a.client.from('exam_attempts').update({ answers: { [question.id]: right.id } }).eq('id', attempt.id).select('id')).length, expected, `save ${age}s after start`)
  }

  // After completion the student cannot change answers
  ok(await service.from('exam_attempts').update({ status: 'completed', score: 4 }).eq('id', attempt.id))
  await a.client.from('exam_attempts').update({ answers: {} }).eq('id', attempt.id)
  assert.equal(Object.keys(ok(await service.from('exam_attempts').select('answers').eq('id', attempt.id).single()).answers).length, 1)

  // Contact form: send without login, read only as admin
  ok(await anon.from('contact_messages').insert({ name: 'check', email: 'check@example.test', message: 'hi' }))
  assert.ok((await anon.from('contact_messages').select('*')).error)
  assert.equal(ok(await a.client.from('contact_messages').select('*')).length, 0)

  // Other embeds used by the app still resolve
  for (const [table, select] of [
    ['categories', 'id, courses (id, subjects (id, question_banks (id, questions (count))), exam_rank_predictions(count))'],
    ['mock_tests', '*, questions:mock_test_questions(count), courses (id, title, category_id)'],
    ['mock_blueprints', '*, courses(title), items:mock_blueprint_items(question_count, subject_id, subjects(title))'],
    ['exam_attempts', '*, mock_tests (id, title, course_id)'],
  ]) ok(await admin.client.from(table).select(select))

  // Deleting an exam cascades cleanly, including answer keys
  ok(await admin.client.from('courses').delete().eq('id', course.id))
  assert.equal(ok(await service.from('question_answer_keys').select('question_id').eq('question_id', question.id)).length, 0)

  console.log('All access checks passed')
} finally {
  if (created.course) await service.from('courses').delete().eq('id', created.course)
  if (created.category) await service.from('categories').delete().eq('id', created.category)
  await service.from('contact_messages').delete().eq('email', 'check@example.test')
  for (const id of created.users) await service.auth.admin.deleteUser(id)
}
