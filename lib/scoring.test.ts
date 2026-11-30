// Run: node --test lib/scoring.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { scoreAnswers } from './scoring.ts'

test('applies marking scheme to correct, wrong and skipped answers', () => {
  const q = (id: string) => ({ id, subject: 'Physics', options: [{ id: `${id}a`, is_correct: true }, { id: `${id}b`, is_correct: false }] })
  const r = scoreAnswers([q('1'), q('2'), q('3')], { '1': '1a', '2': '2b' }, { correct: 4, incorrect: -1, unattempted: 0 })
  assert.deepEqual([r.score, r.totalMarks, r.correct, r.incorrect, r.unattempted], [3, 12, 1, 1, 1])
  assert.deepEqual(r.sections, [{ subject: 'Physics', score: 3, total: 12, correct: 1, incorrect: 1, unattempted: 1 }])
})

test('numerical questions match the typed number', async () => {
  const { isRight } = await import('./scoring.ts')
  const q = { options: [], answer: 12 }
  for (const typed of ['12', '12.0', ' 12', '012']) assert.equal(isRight(q, typed), true, typed)
  for (const typed of ['', ' ', '13', '-12', '12.5', 'x']) assert.equal(isRight(q, typed), false, typed)
})
