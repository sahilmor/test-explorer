// Run: node --test lib/*.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { secondsLeft, timeTakenSeconds, isTooLate } from './timing.ts'

const start = '2026-01-01T00:00:00Z'
const at = (seconds: number) => new Date(start).getTime() + seconds * 1000

test('time comes from the start time, so a refresh does not reset it', () => {
  assert.equal(secondsLeft(start, 10, at(0)), 600)
  assert.equal(secondsLeft(start, 10, at(240)), 360)
  assert.equal(secondsLeft(start, 10, at(900)), 0)
  assert.equal(timeTakenSeconds(start, 10, at(900)), 600)
})

test('answers sent after the grace period are too late', () => {
  assert.equal(isTooLate(start, 10, at(600)), false)
  assert.equal(isTooLate(start, 10, at(630)), false)
  assert.equal(isTooLate(start, 10, at(631)), true)
})
