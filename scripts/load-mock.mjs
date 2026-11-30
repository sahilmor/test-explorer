// Loads a full mock from content/<name>/index.mjs. Checks the paper first, then skips it if a mock with the same title exists.
// Local:  node --env-file=.env.local scripts/load-mock.mjs content/neet-ug-full-mock-1
// Online: node --env-file=.env.production.local scripts/load-mock.mjs content/neet-ug-full-mock-1
// Add --check to validate the paper without touching the database.
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const dir = process.argv[2]
assert(dir, 'Usage: load-mock.mjs content/<name> [--check]')
const { default: paper } = await import(pathToFileURL(resolve(dir, 'index.mjs')))

// Each question: [text, [A, B, C, D], correct index, explanation] or, numerical, [text, null, correct number, explanation]
const counts = {}
for (const [subject, list] of Object.entries(paper.subjects)) {
  const mcq = list.filter((q) => q[1]), numerical = list.filter((q) => !q[1])
  assert.equal(mcq.length, paper.pattern.mcq, `${subject}: ${mcq.length} multiple-choice questions, pattern needs ${paper.pattern.mcq}`)
  assert.equal(numerical.length, paper.pattern.numerical, `${subject}: ${numerical.length} numerical questions, pattern needs ${paper.pattern.numerical}`)
  assert(list.every((q, i) => !q[1] === i >= mcq.length), `${subject}: numerical questions must come after the multiple-choice ones`)
  const seen = new Set()
  for (const [i, [text, options, correct, explanation]] of list.entries()) {
    const where = `${subject} Q${i + 1}`
    assert(text?.trim() && explanation?.trim(), `${where}: needs text and an explanation`)
    assert(!seen.has(text), `${where}: duplicate question`)
    seen.add(text)
    if (options) {
      assert(options.length === 4 && new Set(options).size === 4, `${where}: needs 4 different options`)
      assert(Number.isInteger(correct) && correct >= 0 && correct < 4, `${where}: correct index must be 0 to 3`)
      counts[subject] = (counts[subject] ?? [0, 0, 0, 0]).map((n, k) => n + (k === correct))
    } else {
      assert(Number.isInteger(correct), `${where}: numerical answer must be an integer`)
    }
  }
}
// Ranks as "52,777–1,22,739" (Indian grouping) and percentiles floored to two decimals, so 99.999 never shows as 100
function rankRows({ candidates, byRank, byPercentile }) {
  const n = (x) => Math.max(1, Math.round(x)).toLocaleString('en-IN')
  const range = (a, b) => (a === b ? a : `${a}–${b}`)
  const pct = (p) => (Math.floor(Math.min(p, 99.9999) * 100 + 1e-6) / 100).toFixed(2)
  const toPct = (rank) => 100 * (1 - rank / candidates)
  const toRank = (p) => ((100 - p) / 100) * candidates
  return byRank
    ? byRank.map(([min, max, best, worst]) => ({ min_score: min, max_score: max, approx_rank: range(n(best), n(worst)), approx_percentile: range(pct(toPct(worst)), pct(toPct(best))) }))
    : byPercentile.map(([min, max, low, high]) => ({ min_score: min, max_score: max, approx_rank: range(n(toRank(high)), n(toRank(low))), approx_percentile: range(pct(low), pct(high)) }))
}
if (paper.ranks) {
  const bands = paper.ranks.byRank ?? paper.ranks.byPercentile
  const full = Object.values(paper.subjects).flat().length * paper.mock.marks_correct
  assert.equal(Math.max(...bands.map((b) => b[1])), full, 'Rank bands must reach the full marks')
  bands.forEach((b, i) => assert(i === 0 || b[1] === bands[i - 1][0] - 1, `Rank band ${b[0]}–${b[1]} leaves a gap`))
  if (process.argv.includes('--check')) console.table(rankRows(paper.ranks).slice(0, 4))
}
for (const [subject, c] of Object.entries(counts)) console.log(`${subject.padEnd(12)} correct answers A/B/C/D: ${c.join(' / ')}`)
if (process.argv.includes('--check')) process.exit(0)

const { createClient } = await import('@supabase/supabase-js')
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })
const ok = ({ data, error }) => { assert.ifError(error); return data }
const add = async (table, row) => ok(await db.from(table).insert(row).select().single())
const find = async (table, match) => ok(await db.from(table).select('*').match(match).limit(1).maybeSingle())

const category = await find('categories', { title: paper.category.title }) ?? await add('categories', paper.category)
const course = await find('courses', { slug: paper.course.slug }) ?? await add('courses', { ...paper.course, category_id: category.id, is_published: true })

// The exam's rank table, once per exam. Bands cover every possible score of the full paper.
if (paper.ranks && !(await find('exam_rank_predictions', { course_id: course.id }))) {
  ok(await db.from('exam_rank_predictions').insert(rankRows(paper.ranks).map((r) => ({ ...r, course_id: course.id }))))
  console.log(`${paper.course.title}: rank table loaded`)
}
if (await find('mock_tests', { course_id: course.id, title: paper.mock.title })) {
  console.log(`${paper.mock.title} is already loaded`)
  process.exit(0)
}

// ponytail: rows go in one by one with no transaction; if it fails half way, delete the mock and run it again
const total = Object.values(paper.subjects).flat().length
const mock = await add('mock_tests', { ...paper.mock, course_id: course.id, total_marks: total * paper.mock.marks_correct, marks_unattempted: 0, is_active: false })
let position = 0
for (const [title, list] of Object.entries(paper.subjects)) {
  const subject = await find('subjects', { course_id: course.id, title }) ?? await add('subjects', { course_id: course.id, title })
  const bank = await add('question_banks', { subject_id: subject.id, title: `${paper.mock.title}: ${title}` })
  for (const [i, [text, options, correct, explanation]] of list.entries()) {
    const q = await add('questions', { question_bank_id: bank.id, text, order_index: i + 1 })
    if (options) {
      const saved = ok(await db.from('question_options').insert(options.map((o) => ({ question_id: q.id, text: o }))).select())
      const byText = new Map(saved.map((o) => [o.text, o.id]))
      ok(await db.from('question_answer_keys').insert({ question_id: q.id, correct_option_id: byText.get(options[correct]), explanation }))
    } else {
      ok(await db.from('question_answer_keys').insert({ question_id: q.id, correct_value: correct, explanation }))
    }
    ok(await db.from('mock_test_questions').insert({ mock_test_id: mock.id, question_id: q.id, position: ++position }))
  }
}
// Shown to students only once every question is in
ok(await db.from('mock_tests').update({ is_active: true }).eq('id', mock.id))
console.log(`${paper.mock.title}: ${position} questions loaded`)
