import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import MockTestInterface from '../MockTestInterface'
import GuestStart from '@/components/exam/GuestStart'
import { sectionsOf } from '@/components/exam/format'
import { getKeyedQuestions } from '@/lib/db/answer-keys'
import { createClient } from '@/lib/supabase/server'
import { secondsLeft } from '@/lib/timing'
import type { Question } from '@/components/exam/types'

type Row = {
  position: number | null
  question: {
    id: string; text: string; direction: string | null; order_index: number
    options: { id: string; text: string }[]
    question_bank: { subject: { title: string } | null } | null
  } | null
}

export const metadata: Metadata = { title: 'Mock test' }

export default async function MockExamPage({ params }: { params: Promise<{ mockId: string }> }) {
  const { mockId } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: profile }, { data: mock }] = await Promise.all([
    user ? supabase.from('profiles').select('full_name').eq('id', user.id).single() : Promise.resolve({ data: null }),
    supabase
      .from('mock_tests')
      .select('title, course_id, duration_minutes, total_marks, marks_correct, marks_incorrect, marks_unattempted')
      .eq('id', mockId)
      .maybeSingle(),
  ])
  if (!mock) return notFound()
  const exam = { ...mock, total_marks: Number(mock.total_marks), marks_correct: Number(mock.marks_correct), marks_incorrect: Number(mock.marks_incorrect), marks_unattempted: Number(mock.marks_unattempted) }

  // No account yet: show the instructions only. Questions stay hidden until Begin makes the visitor a guest.
  if (!user) {
    const outline = await getKeyedQuestions(mockId)
    return (
      <GuestStart
        mockId={mockId}
        exam={exam}
        sections={sectionsOf(outline)}
        questionCount={outline.length}
        numerical={outline.some((q) => q.answer != null)}
      />
    )
  }

  // Questions without answers or explanations (those stay on the server), and a running attempt to resume.
  // A new attempt starts only when the student presses Begin.
  const [{ data: rows, error }, { data: attempt }] = await Promise.all([
    supabase
      .from('mock_test_questions')
      .select(`position, question:questions (
        id, text, direction, order_index,
        options:question_options!question_options_question_id_fkey (id, text),
        question_bank:question_banks (subject:subjects (title))
      )`)
      .eq('mock_test_id', mockId),
    supabase
      .from('exam_attempts')
      .select('started_at, duration_minutes, answers, progress')
      .eq('user_id', user.id)
      .eq('mock_test_id', mockId)
      .eq('status', 'in_progress')
      .maybeSingle(),
  ])
  if (error) console.error('Questions fetch error:', error)

  // Fixed order, so question numbers stay the same after a refresh
  const questions: Question[] = ((rows ?? []) as unknown as Row[])
    .filter((r): r is Row & { question: NonNullable<Row['question']> } => !!r.question)
    .sort((a, b) =>
      (a.position ?? Infinity) - (b.position ?? Infinity) ||
      a.question.order_index - b.question.order_index ||
      a.question.id.localeCompare(b.question.id))
    .map(({ question: q }) => ({
      id: q.id,
      text: q.text,
      direction: q.direction,
      subject: q.question_bank?.subject?.title ?? 'General',
      options: q.options,
    }))


  return (
    <MockTestInterface
      exam={exam}
      questions={questions}
      mockId={mockId}
      candidate={profile?.full_name || (user.is_anonymous ? 'Guest' : 'Candidate')}
      resume={attempt ? { secondsLeft: secondsLeft(attempt.started_at, attempt.duration_minutes), answers: attempt.answers, progress: attempt.progress } : null}
    />
  )
}
