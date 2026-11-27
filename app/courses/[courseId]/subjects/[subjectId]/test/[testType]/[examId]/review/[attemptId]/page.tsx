import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { getKeyedQuestions } from '@/lib/db/answer-keys'
import ReviewInterface from '@/components/Courses/ReviewInterface'

export default async function ReviewPage({ 
  params,
  searchParams
}: { 
  params: Promise<{ courseId: string; subjectId: string; testType: string; examId: string; attemptId: string }> 
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const supabase = await createClient()
  const { courseId, subjectId, testType, examId, attemptId } = await params
  const { returnTo } = await searchParams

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

  if (!attempt || attempt.mock_test_id !== examId) return notFound()

  const examTitle = (attempt.mock_tests as any)?.title || 'Mock Test'
  const questions = await getKeyedQuestions(attempt.mock_test_id)

  // Link to go back to (Result Page)
  const defaultBack = `/courses/${courseId}/subjects/${subjectId}/test/${testType}/${examId}/result/${attemptId}`
  const backLink = returnTo ? decodeURIComponent(returnTo as string) : defaultBack

  return (
    <ReviewInterface 
      examTitle={examTitle}
      questions={questions}
      userAnswers={attempt.answers || {}} 
      backLink={backLink}
    />
  )
}