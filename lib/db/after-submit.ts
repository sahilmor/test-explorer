import 'server-only'

import type { SupabaseClient } from '@supabase/supabase-js'
import type { KeyedQuestion } from '@/lib/db/answer-keys'
import type { Confidence } from '@/components/exam/types'
import { outcomeOf } from '@/lib/strategy'
import { deckUpdates, type Card } from '@/lib/mistakes'
import { sendOnce, toWhatsAppNumber } from '@/lib/whatsapp'

// Adds this attempt's wrong answers and lucky guesses to the deck, or moves cards on after a mistakes mock
export async function updateMistakeDeck(
  db: SupabaseClient,
  opts: { userId: string; courseId: string; personal: boolean; questions: KeyedQuestion[]; answers: Record<string, string>; confidence: Record<string, Confidence> },
) {
  const outcomes = Object.fromEntries(opts.questions.map((q) => [q.id, outcomeOf(q, opts.answers)]))
  let existing = new Map<string, Card>()
  if (opts.personal) {
    const { data } = await db
      .from('mistake_cards')
      .select('question_id, course_id, reason, streak, mastered_at')
      .eq('user_id', opts.userId)
      .in('question_id', Object.keys(outcomes))
    existing = new Map((data as Card[] | null ?? []).map((c) => [c.question_id, c]))
  }
  const rows = deckUpdates({ personal: opts.personal, courseId: opts.courseId, outcomes, confidence: opts.confidence, existing, now: new Date().toISOString() })
  if (!rows.length) return
  const { error } = await db.from('mistake_cards').upsert(rows.map((r) => ({ user_id: opts.userId, ...r })), { onConflict: 'user_id,question_id' })
  if (error) console.error('Mistakes deck update failed:', error)
}

// Result summary on WhatsApp for students who turned it on in their profile
export async function sendResultWhatsApp(
  db: SupabaseClient,
  opts: { userId: string; attemptId: string; title: string; score: number; total: number; tip: string },
) {
  const { data: profile } = await db.from('profiles').select('full_name, phone, whatsapp_opt_in').eq('id', opts.userId).single()
  if (!profile?.whatsapp_opt_in) return
  await sendOnce(db, {
    userId: opts.userId,
    kind: 'result',
    ref: opts.attemptId,
    to: toWhatsAppNumber(profile.phone),
    template: process.env.WHATSAPP_RESULT_TEMPLATE ?? 'mock_result',
    params: [(profile.full_name ?? 'there').split(' ')[0], opts.title, String(opts.score), String(opts.total), opts.tip],
    urlSuffix: opts.attemptId,
  })
}
