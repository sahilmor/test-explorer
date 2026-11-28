import { test } from 'node:test'
import assert from 'node:assert/strict'
import { breakEven, confidenceReport, timeReport, topTip } from './strategy.ts'

const m = { correct: 4, incorrect: -1 }
// q1..q6 Physics, q7..q8 Chemistry; option 'a' is always right
const q = (id: string, subject: string) => ({ id, subject, options: [{ id: 'a', is_correct: true }, { id: 'b', is_correct: false }] })
const questions = [...['q1', 'q2', 'q3', 'q4', 'q5', 'q6'].map((id) => q(id, 'Physics')), q('q7', 'Chemistry'), q('q8', 'Chemistry')]

test('break-even accuracy for +4 / -1 is 20%', () => {
  assert.equal(breakEven(m), 0.2)
})

test('confidence report groups answers and advises on guesses', () => {
  const answers = { q1: 'a', q2: 'b', q3: 'b', q4: 'b', q5: 'a', q7: 'b' }
  const confidence = { q1: 'sure', q2: 'guess', q3: 'guess', q4: 'guess', q5: 'half', q7: 'sure' } as const
  const r = confidenceReport(questions, answers, confidence, m)
  assert.deepEqual(r.levels.guess, { answered: 3, correct: 0, wrong: 3, net: -3, accuracy: 0 })
  assert.deepEqual(r.levels.sure, { answered: 2, correct: 1, wrong: 1, net: 3, accuracy: 0.5 })
  assert.equal(r.tagged, 6)
  assert.deepEqual(r.sureWrong, ['q7'])
  assert.equal(r.guessAdvice, 'stop')   // 0% is below the 20% break-even
  assert.equal(r.halfAdvice, null)      // one 50-50 answer is too few to judge
  assert.match(topTip(r, timeReport(questions, answers, {}, m)), /guesses cost you 3 marks/)
})

test('time report: per subject, order, never opened, sinks and suggestion', () => {
  const answers = { q1: 'a', q2: 'b', q7: 'a', q8: 'a' }
  const progress = {
    time: { q1: 60, q2: 300, q3: 120, q7: 60, q8: 60 },
    first: { q7: 0, q8: 70, q1: 140, q2: 200, q3: 500 },
  }
  const r = timeReport(questions, answers, progress, m)
  assert.equal(r.hasData, true)
  assert.deepEqual(r.order, ['Chemistry', 'Physics'])
  assert.equal(r.unopened, 3)                                   // q4, q5, q6
  const physics = r.subjects.find((s) => s.subject === 'Physics')!
  assert.deepEqual([physics.seconds, physics.correct, physics.wrong, physics.skipped, physics.marks, physics.opened], [480, 1, 1, 4, 3, 3])
  assert.deepEqual(r.sinks.map((s) => [s.number, s.seconds, s.outcome]), [[2, 300, 'wrong'], [3, 120, 'skipped']])
  assert.deepEqual(r.suggestedOrder, ['Chemistry', 'Physics']) // 4 marks/min against 0.375
})

test('no timing data (older attempts)', () => {
  assert.equal(timeReport(questions, {}, {}, m).hasData, false)
})
