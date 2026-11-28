import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getKeyedQuestions } from '@/lib/db/answer-keys'
import ReviewInterface from '@/components/Courses/ReviewInterface'

export const metadata: Metadata = { title: 'Review answers' }

export default async function ReviewPage({ params }: { params: Promise<{ attemptId: string }> }) {
  const supabase = await createClient()
  const { attemptId } = await params

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return redirect('/login')

  // Answers are shown only to the owner, and only after submitting
  const { data: attempt } = await supabase
    .from('exam_attempts')
    .select('answers, mock_test_id, mock_tests(title)')
    .eq('id', attemptId)
    .eq('user_id', user.id)
    .eq('status', 'completed')
    .maybeSingle()
  if (!attempt) return notFound()

  return (
    <ReviewInterface
      examTitle={(attempt.mock_tests as unknown as { title: string } | null)?.title || 'Mock test'}
      questions={await getKeyedQuestions(attempt.mock_test_id)}
      userAnswers={attempt.answers || {}}
      backLink={`/mocktest/attempt/${attemptId}/result`}
    />
  )
}
