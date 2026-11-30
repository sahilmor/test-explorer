import 'server-only'

import { createAdminClient } from '@/lib/supabase/admin'

export interface KeyedQuestion {
  id: string
  text: string
  subject: string
  explanation: string | null
  answer: number | null
  options: { id: string; text: string; is_correct: boolean }[]
}

// Reads the protected answer keys with the service role.
// Callers must first confirm the user is allowed to see them (own attempt).
export async function getKeyedQuestions(mockTestId: string): Promise<KeyedQuestion[]> {
  const { data, error } = await createAdminClient()
    .from('mock_test_questions')
    .select(`position, question:questions (
      id, text, order_index,
      question_bank:question_banks (subject:subjects (title)),
      options:question_options!question_options_question_id_fkey (id, text),
      key:question_answer_keys (correct_option_id, correct_value, explanation)
    )`)
    .eq('mock_test_id', mockTestId)

  if (error) throw new Error(`Failed to load questions: ${error.message}`)

  // Same order as the test screen, so question numbers match
  type Key = { correct_option_id: string | null; correct_value: number | string | null; explanation: string | null }
  type Row = {
    position: number | null
    question: {
      id: string; text: string; order_index: number
      question_bank: { subject: { title: string } | null } | null
      options: { id: string; text: string }[]
      key: Key | Key[] | null
    } | null
  }
  const rows = (data as unknown as Row[])
    .filter((r): r is Row & { question: NonNullable<Row['question']> } => !!r.question)
    .sort((a, b) =>
    (a.position ?? Infinity) - (b.position ?? Infinity) ||
    a.question.order_index - b.question.order_index ||
    a.question.id.localeCompare(b.question.id))

  return rows.map(({ question: q }): KeyedQuestion => {
    // PostgREST returns a one-to-one embed as an object, or an array on some versions
    const key = Array.isArray(q.key) ? q.key[0] : q.key
    return {
      id: q.id,
      text: q.text,
      subject: q.question_bank?.subject?.title || 'General',
      explanation: key?.explanation ?? null,
      answer: key?.correct_value == null ? null : Number(key.correct_value),
      options: q.options.map((o) => ({ ...o, is_correct: o.id === key?.correct_option_id })),
    }
  })
}
