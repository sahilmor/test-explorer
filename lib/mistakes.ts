// Mistakes deck rules. A normal mock adds wrong answers and lucky guesses (right, but tagged 50-50 or guess).
// A mistakes mock moves each card on: right without guessing twice in a row masters it, wrong resets it.
import type { Confidence } from '../components/exam/types.ts'
import type { Outcome } from './strategy.ts'

export type Card = { question_id: string; course_id: string; reason: 'wrong' | 'lucky'; streak: number; mastered_at: string | null }
export type CardRow = Card & { last_seen_at: string }

export const MASTERY_STREAK = 2

export function deckUpdates(opts: {
  personal: boolean
  courseId: string
  outcomes: Record<string, Outcome>
  confidence: Record<string, Confidence>
  existing: Map<string, Card>
  now: string
}): CardRow[] {
  const { personal, courseId, outcomes, confidence, existing, now } = opts
  const rows: CardRow[] = []
  for (const [id, outcome] of Object.entries(outcomes)) {
    const level = confidence[id]
    if (!personal) {
      const lucky = outcome === 'correct' && (level === 'half' || level === 'guess')
      if (outcome !== 'wrong' && !lucky) continue
      rows.push({ question_id: id, course_id: courseId, reason: lucky ? 'lucky' : 'wrong', streak: 0, mastered_at: null, last_seen_at: now })
      continue
    }
    const card = existing.get(id)
    if (!card) continue
    if (outcome === 'skipped') { rows.push({ ...card, last_seen_at: now }); continue }
    if (outcome === 'wrong') { rows.push({ ...card, reason: 'wrong', streak: 0, mastered_at: null, last_seen_at: now }); continue }
    // Right, but a guess proves nothing: the streak stays where it was
    const streak = level === 'guess' ? card.streak : card.streak + 1
    rows.push({ ...card, streak, mastered_at: streak >= MASTERY_STREAK ? now : null, last_seen_at: now })
  }
  return rows
}
