import { test } from 'node:test'
import assert from 'node:assert/strict'
import { peerStats } from './peers.ts'

const row = (user_id: string, score: number, completed_at: string, t = 600) => ({ user_id, score, time_taken_seconds: t, completed_at })

test('needs five other students, counted once each by their first attempt', () => {
  const rows = [row('me', 40, '1'), row('a', 10, '1'), row('a', 60, '2'), row('b', 20, '1'), row('c', 30, '1'), row('d', 50, '1')]
  assert.equal(peerStats(rows, 'me', 40), null)
  const s = peerStats([...rows, row('e', 40, '1', 1200)], 'me', 40)!
  assert.deepEqual(s, { students: 5, average: 30, best: 50, averageSeconds: 720, beatPercent: 60 })
})
