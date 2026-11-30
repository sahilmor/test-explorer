// How one attempt compares with other students who took the same mock.
// Each student counts once, by their first completed attempt, since a retake of a seen paper is easier.
export type PeerRow = { user_id: string; score: number | string | null; time_taken_seconds: number | null; completed_at: string | null }
export type PeerStats = { students: number; average: number; best: number; averageSeconds: number; beatPercent: number }

export const MIN_PEERS = 5

export function peerStats(rows: PeerRow[], me: string, myScore: number): PeerStats | null {
  const first = new Map<string, PeerRow>()
  for (const r of [...rows].sort((a, b) => String(a.completed_at).localeCompare(String(b.completed_at)))) {
    if (r.user_id !== me && !first.has(r.user_id)) first.set(r.user_id, r)
  }
  const others = [...first.values()]
  if (others.length < MIN_PEERS) return null
  const scores = others.map((r) => Number(r.score ?? 0))
  const times = others.map((r) => r.time_taken_seconds ?? 0)
  const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length
  return {
    students: others.length,
    average: Math.round(mean(scores) * 10) / 10,
    best: Math.max(...scores),
    averageSeconds: Math.round(mean(times)),
    beatPercent: Math.round((100 * scores.filter((s) => s < myScore).length) / others.length),
  }
}
