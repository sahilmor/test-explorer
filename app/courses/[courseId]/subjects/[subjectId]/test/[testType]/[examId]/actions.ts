'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getKeyedQuestions } from '@/lib/db/answer-keys'
import { scoreAnswers } from '@/lib/scoring'

export async function submitExamAction(
  examId: string,
  courseId: string,
  subjectId: string,
  answers: Record<string, string>,
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  // Only a started, unfinished attempt owned by this user can be submitted
  const { data: attempt } = await supabase
    .from('exam_attempts')
    .select('id, started_at, duration_minutes')
    .eq('user_id', user.id)
    .eq('mock_test_id', examId)
    .eq('status', 'in_progress')
    .maybeSingle()
  if (!attempt) return { error: 'Attempt not found or already submitted.' }

  const { data: mock } = await supabase
    .from('mock_tests')
    .select('title, course_id, marks_correct, marks_incorrect, marks_unattempted')
    .eq('id', examId)
    .single()
  if (!mock) return { error: 'Failed to load marking scheme.' }

  const result = scoreAnswers(await getKeyedQuestions(examId), answers, {
    correct: Number(mock.marks_correct),
    incorrect: Number(mock.marks_incorrect),
    unattempted: Number(mock.marks_unattempted),
  })

  // Time comes from the server clock, capped at the test duration
  const elapsed = Math.round((Date.now() - new Date(attempt.started_at).getTime()) / 1000)
  const timeTaken = Math.min(elapsed, attempt.duration_minutes * 60)

  const { data: prediction } = await supabase
    .from('exam_rank_predictions')
    .select('approx_rank, approx_percentile')
    .eq('course_id', mock.course_id)
    .lte('min_score', result.score)
    .gte('max_score', result.score)
    .limit(1)
    .maybeSingle()

  // Students have no permission to write scores, so the server does it
  const { data: saved, error } = await createAdminClient()
    .from('exam_attempts')
    .update({
      status: 'completed',
      answers,
      score: result.score,
      total_marks: result.totalMarks,
      percentage: result.totalMarks > 0 ? (result.score / result.totalMarks) * 100 : 0,
      time_taken_seconds: timeTaken,
      completed_at: new Date().toISOString(),
    })
    .eq('id', attempt.id)
    .eq('user_id', user.id)
    .eq('status', 'in_progress')
    .select('id')
    .single()

  if (error) {
    console.error('Submission Error:', error)
    return { error: 'Failed to save attempt' }
  }

  return {
    success: true as const,
    attemptId: saved.id as string,
    redirectUrl: `/courses/${courseId}/subjects/${subjectId}/test/mock/${examId}/result/${saved.id}`,
    examTitle: mock.title as string,
    timeTaken,
    ...result,
    predictedRank: prediction?.approx_rank ?? null,
    predictedPercentile: prediction?.approx_percentile ?? null,
  }
}
