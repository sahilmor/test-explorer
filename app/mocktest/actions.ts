'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getKeyedQuestions } from '@/lib/db/answer-keys'
import { scoreAnswers } from '@/lib/scoring'
import { isTooLate, secondsLeft, timeTakenSeconds } from '@/lib/timing'
import type { Progress } from '@/components/exam/types'

// Starts the clock, or returns the attempt that is already running
export async function startMockAction(mockId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  // One open attempt per test is allowed, so a duplicate (23505) means it already exists
  const { error } = await supabase.from('exam_attempts').insert({ user_id: user.id, mock_test_id: mockId })
  if (error && error.code !== '23505') {
    console.error('Attempt creation failed:', error)
    return { error: 'Could not start the test.' }
  }

  const { data: attempt } = await supabase
    .from('exam_attempts')
    .select('started_at, duration_minutes, answers, progress')
    .eq('user_id', user.id)
    .eq('mock_test_id', mockId)
    .eq('status', 'in_progress')
    .single()
  if (!attempt) return { error: 'Could not start the test.' }

  return {
    secondsLeft: secondsLeft(attempt.started_at, attempt.duration_minutes),
    answers: attempt.answers as Record<string, string>,
    progress: attempt.progress as Progress,
  }
}

// The database refuses saves after the deadline, so 0 rows means it was not stored
export async function saveAnswersAction(mockId: string, answers: Record<string, string>, progress: Progress = {}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { saved: false }

  const { data, error } = await supabase
    .from('exam_attempts')
    .update({ answers, progress })
    .eq('user_id', user.id)
    .eq('mock_test_id', mockId)
    .eq('status', 'in_progress')
    .select('id')

  return { saved: !error && data.length === 1 }
}

export async function submitMockTestAction(
  mockId: string,
  answers: Record<string, string>,
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  // Only a started, unfinished attempt owned by this user can be submitted
  const { data: attempt } = await supabase
    .from('exam_attempts')
    .select('id, started_at, duration_minutes, answers')
    .eq('user_id', user.id)
    .eq('mock_test_id', mockId)
    .eq('status', 'in_progress')
    .maybeSingle()
  if (!attempt) return { error: 'Attempt not found or already submitted.', finished: true }

  // After the deadline only the answers saved in time count
  const finalAnswers = isTooLate(attempt.started_at, attempt.duration_minutes)
    ? (attempt.answers as Record<string, string>)
    : answers

  const { data: mock } = await supabase
    .from('mock_tests')
    .select('title, course_id, marks_correct, marks_incorrect, marks_unattempted')
    .eq('id', mockId)
    .single()
  if (!mock) return { error: 'Failed to load marking scheme.' }

  const result = scoreAnswers(await getKeyedQuestions(mockId), finalAnswers, {
    correct: Number(mock.marks_correct),
    incorrect: Number(mock.marks_incorrect),
    unattempted: Number(mock.marks_unattempted),
  })

  // Time comes from the server clock, capped at the test duration
  const timeTaken = timeTakenSeconds(attempt.started_at, attempt.duration_minutes)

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
      answers: finalAnswers,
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
    title: mock.title as string,
    timeTaken,
    ...result,
    predictedRank: prediction?.approx_rank ?? null,
    predictedPercentile: prediction?.approx_percentile ?? null,
  }
}
