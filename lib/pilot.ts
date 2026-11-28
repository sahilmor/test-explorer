// Pilot funnel: of the students who signed up, how many started a mock,
// finished one, and came back on a later day (India time).
import { TIME_ZONE } from './dates.ts'

export type AttemptRow = { user_id: string; status: string; started_at: string }

const day = (iso: string) => new Date(iso).toLocaleDateString('en-CA', { timeZone: TIME_ZONE })

export function pilotCounts(rows: AttemptRow[]) {
  const days = new Map<string, Set<string>>()
  const finished = new Set<string>()
  for (const row of rows) {
    if (!days.has(row.user_id)) days.set(row.user_id, new Set())
    days.get(row.user_id)!.add(day(row.started_at))
    if (row.status === 'completed') finished.add(row.user_id)
  }
  const returned = [...days.values()].filter((d) => d.size > 1).length
  return { started: days.size, finished: finished.size, returned }
}
