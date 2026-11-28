import { test } from 'node:test'
import assert from 'node:assert/strict'
import { pilotCounts } from './pilot.ts'

test('counts started, finished and returned students', () => {
  const rows = [
    // a: finished, came back the next day
    { user_id: 'a', status: 'completed', started_at: '2026-12-01T05:00:00Z' },
    { user_id: 'a', status: 'in_progress', started_at: '2026-12-02T05:00:00Z' },
    // b: two attempts the same India day (19:00 and 23:00 UTC are both 2 Dec IST)
    { user_id: 'b', status: 'completed', started_at: '2026-12-01T19:00:00Z' },
    { user_id: 'b', status: 'completed', started_at: '2026-12-01T23:00:00Z' },
    // c: started, never finished
    { user_id: 'c', status: 'in_progress', started_at: '2026-12-01T05:00:00Z' },
  ]
  assert.deepEqual(pilotCounts(rows), { started: 3, finished: 2, returned: 1 })
  assert.deepEqual(pilotCounts([]), { started: 0, finished: 0, returned: 0 })
})
