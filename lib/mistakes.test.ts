import { test } from 'node:test'
import assert from 'node:assert/strict'
import { deckUpdates, type Card } from './mistakes.ts'

const now = '2026-11-28T10:00:00Z'

test('a normal mock adds wrong answers and lucky guesses only', () => {
  const rows = deckUpdates({
    personal: false, courseId: 'c', now, existing: new Map(),
    outcomes: { q1: 'wrong', q2: 'correct', q3: 'correct', q4: 'skipped', q5: 'correct' },
    confidence: { q2: 'guess', q3: 'sure', q5: 'half' },
  })
  assert.deepEqual(rows.map((r) => [r.question_id, r.reason, r.streak]), [['q1', 'wrong', 0], ['q2', 'lucky', 0], ['q5', 'lucky', 0]])
})

test('a mistakes mock masters after two right answers and resets on a wrong one', () => {
  const card = (id: string, streak: number): [string, Card] => [id, { question_id: id, course_id: 'c', reason: 'wrong', streak, mastered_at: null }]
  const existing = new Map([card('q1', 1), card('q2', 0), card('q3', 1), card('q4', 1), card('q5', 0)])
  const rows = deckUpdates({
    personal: true, courseId: 'c', now, existing,
    outcomes: { q1: 'correct', q2: 'correct', q3: 'wrong', q4: 'correct', q5: 'skipped', q9: 'wrong' },
    confidence: { q4: 'guess' },
  })
  const by = Object.fromEntries(rows.map((r) => [r.question_id, [r.streak, r.mastered_at]]))
  assert.deepEqual(by.q1, [2, now])   // second right answer: mastered
  assert.deepEqual(by.q2, [1, null])
  assert.deepEqual(by.q3, [0, null])  // wrong resets
  assert.deepEqual(by.q4, [1, null])  // a lucky guess does not count
  assert.deepEqual(by.q5, [0, null])  // skipped: only marked as seen
  assert.equal(by.q9, undefined)      // not in the deck: ignored
})
