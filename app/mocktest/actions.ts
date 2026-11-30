'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getKeyedQuestions } from '@/lib/db/answer-keys'
import { scoreAnswers } from '@/lib/scoring'
import { isTooLate, secondsLeft, timeTakenSeconds } from '@/lib/timing'
import type { Progress } from '@/components/exam/types'
import { after } from 'next/server'
import { confidenceReport, timeReport, topTip } from '@/lib/strategy'
import { sendResultWhatsApp, updateMistakeDeck } from '@/lib/db/after-submit'

// Starts the clock, or returns the attempt that is already running.
// A visitor without an account becomes a guest (anonymous sign-in); signing up later keeps the attempt.
export async function startMockAction(mockId: string, captchaToken?: string) {
  const supabase = await createClient()
  let { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    const { data, error } = await supabase.auth.signInAnonymously({ options: { captchaToken: captchaToken || undefined } })
    if (error || !data.user) {
      console.error('Guest sign-in failed:', error?.message)
      if (error?.message?.toLowerCase().includes('captcha')) return { error: 'The security check failed. Reload the page and try again.' }
      return { error: 'Log in or sign up to start this test.', needsAccount: true }
    }
    user = data.user
  }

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
  progress: Progress = {},
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  // Only a started, unfinished attempt owned by this user can be submitted
  const { data: attempt } = await supabase
    .from('exam_attempts')
    .select('id, started_at, duration_minutes, answers, progress')
    .eq('user_id', user.id)
    .eq('mock_test_id', mockId)
    .eq('status', 'in_progress')
    .maybeSingle()
  if (!attempt) return { error: 'Attempt not found or already submitted.', finished: true }

  // After the deadline only what was saved in time counts
  const tooLate = isTooLate(attempt.started_at, attempt.duration_minutes)
  const finalAnswers = tooLate ? (attempt.answers as Record<string, string>) : answers
  const finalProgress = tooLate ? (attempt.progress as Progress) : progress

  const { data: mock } = await supabase
    .from('mock_tests')
    .select('title, course_id, owner_id, marks_correct, marks_incorrect, marks_unattempted')
    .eq('id', mockId)
    .single()
  if (!mock) return { error: 'Failed to load marking scheme.' }

  const keyed = await getKeyedQuestions(mockId)
  const marks = { correct: Number(mock.marks_correct), incorrect: Number(mock.marks_incorrect), unattempted: Number(mock.marks_unattempted) }
  const result = scoreAnswers(keyed, finalAnswers, marks)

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
  const admin = createAdminClient()
  const { data: saved, error } = await admin
    .from('exam_attempts')
    .update({
      status: 'completed',
      answers: finalAnswers,
      progress: finalProgress ?? {},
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

  // Before returning, so the result page already shows the updated deck
  const confidence = finalProgress?.confidence ?? {}
  await updateMistakeDeck(admin, { userId: user.id, courseId: mock.course_id, personal: !!mock.owner_id, questions: keyed, answers: finalAnswers, confidence })

  // After the response, so a slow WhatsApp call never delays the result
  const tip = topTip(confidenceReport(keyed, finalAnswers, confidence, marks), timeReport(keyed, finalAnswers, finalProgress ?? {}, marks))
  after(() => sendResultWhatsApp(admin, { userId: user.id, attemptId: saved.id, title: mock.title, score: result.score, total: result.totalMarks, tip }))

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

const MISTAKES_MOCK_SIZE = 20

// Builds a personal mock from the student's unmastered mistakes (oldest first), or reopens one in progress
export async function startMistakesMockAction(): Promise<{ mockId: string } | { error: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Log in to start a mistakes mock.' }
  const admin = createAdminClient()

  const { data: open } = await supabase
    .from('exam_attempts')
    .select('mock_test_id, mock_tests!inner (owner_id)')
    .eq('user_id', user.id)
    .eq('status', 'in_progress')
    .not('mock_tests.owner_id', 'is', null)
    .limit(1)
    .maybeSingle()
  if (open) return { mockId: open.mock_test_id }

  // A mistakes mock created but never started is replaced, so they do not pile up
  const { data: mine } = await admin.from('mock_tests').select('id, exam_attempts (count)').eq('owner_id', user.id)
  const unstarted = (mine ?? []).filter((m) => !(m.exam_attempts as { count: number }[])?.[0]?.count).map((m) => m.id)
  if (unstarted.length) await admin.from('mock_tests').delete().in('id', unstarted)

  const { data: cards } = await admin
    .from('mistake_cards')
    .select('question_id, course_id')
    .eq('user_id', user.id)
    .is('mastered_at', null)
    .order('last_seen_at', { ascending: true, nullsFirst: true })
    .order('added_at')
    .limit(200)
  if (!cards?.length) return { error: 'Your mistakes deck is empty. Take a mock first.' }

  // One exam per mistakes mock: the one with the most open mistakes
  const tally = new Map<string, number>()
  for (const c of cards) tally.set(c.course_id, (tally.get(c.course_id) ?? 0) + 1)
  const courseId = [...tally.entries()].sort((a, b) => b[1] - a[1])[0][0]
  const picked = cards.filter((c) => c.course_id === courseId).slice(0, MISTAKES_MOCK_SIZE).map((c) => c.question_id)

  // Group by subject in the exam's own subject order, like the real paper
  const [{ data: subjects }, { data: qs }, { data: model }] = await Promise.all([
    admin.from('subjects').select('title').eq('course_id', courseId).order('created_at'),
    admin.from('questions').select('id, question_bank:question_banks (subject:subjects (title))').in('id', picked),
    admin.from('mock_tests').select('marks_correct, marks_incorrect, marks_unattempted').eq('course_id', courseId).is('owner_id', null).limit(1).maybeSingle(),
  ])
  const rank = new Map((subjects ?? []).map((s, i) => [s.title, i]))
  const subjectOf = new Map((qs ?? []).map((q) => [q.id, (q.question_bank as unknown as { subject: { title: string } | null } | null)?.subject?.title ?? '']))
  picked.sort((a, b) => (rank.get(subjectOf.get(a) ?? '') ?? 99) - (rank.get(subjectOf.get(b) ?? '') ?? 99))

  const marks = { correct: Number(model?.marks_correct ?? 4), incorrect: Number(model?.marks_incorrect ?? -1), unattempted: Number(model?.marks_unattempted ?? 0) }
  const { data: mock, error } = await admin
    .from('mock_tests')
    .insert({
      course_id: courseId,
      owner_id: user.id,
      title: `Mistakes mock, ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' })}`,
      description: 'Questions you got wrong or guessed right. Each one leaves your deck once you get it right twice.',
      duration_minutes: Math.max(5, picked.length), // NEET pace: about a minute a question
      total_marks: picked.length * marks.correct,
      marks_correct: marks.correct,
      marks_incorrect: marks.incorrect,
      marks_unattempted: marks.unattempted,
    })
    .select('id')
    .single()
  if (error || !mock) {
    console.error('Mistakes mock creation failed:', error)
    return { error: 'Could not create your mistakes mock. Try again.' }
  }
  const { error: qError } = await admin
    .from('mock_test_questions')
    .insert(picked.map((question_id, i) => ({ mock_test_id: mock.id, question_id, position: i + 1 })))
  if (qError) {
    await admin.from('mock_tests').delete().eq('id', mock.id)
    return { error: 'Could not create your mistakes mock. Try again.' }
  }
  return { mockId: mock.id }
}
