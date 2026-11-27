import 'server-only'

import { createAdminClient } from '@/lib/supabase/admin'

export interface KeyedQuestion {
  id: string
  text: string
  subject: string
  explanation: string | null
  options: { id: string; text: string; is_correct: boolean }[]
}

// Reads the protected answer keys with the service role.
// Callers must first confirm the user is allowed to see them (own attempt).
export async function getKeyedQuestions(mockTestId: string): Promise<KeyedQuestion[]> {
  const { data, error } = await createAdminClient()
    .from('mock_test_questions')
    .select(`question:questions (
      id, text,
      question_bank:question_banks (subject:subjects (title)),
      options:question_options!question_options_question_id_fkey (id, text),
      key:question_answer_keys (correct_option_id, explanation)
    )`)
    .eq('mock_test_id', mockTestId)

  if (error) throw new Error(`Failed to load questions: ${error.message}`)

  return (data as any[]).map(({ question: q }) => {
    // PostgREST returns a one-to-one embed as an object, or an array on some versions
    const key = Array.isArray(q.key) ? q.key[0] : q.key
    return {
      id: q.id,
      text: q.text,
      subject: q.question_bank?.subject?.title || 'General',
      explanation: key?.explanation ?? null,
      options: q.options.map((o: { id: string; text: string }) => ({ ...o, is_correct: o.id === key?.correct_option_id })),
    }
  })
}
