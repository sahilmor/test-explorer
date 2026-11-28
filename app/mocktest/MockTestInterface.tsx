'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import { saveAnswersAction, startMockAction, submitMockTestAction } from './actions'
import { StartStage } from '@/components/exam/stages/StartStage'
import { TestStage } from '@/components/exam/stages/TestStage'
import { sectionsOf } from '@/components/exam/format'
import type { ExamData, Mark, Progress, Question, QuestionStatus, SaveState } from '@/components/exam/types'

interface MockInterfaceProps {
  exam: ExamData
  questions: Question[]
  mockId: string
  candidate: string
  resume: { secondsLeft: number; answers: Record<string, string>; progress?: Progress } | null
}

const RETRY_MS = 5000

export default function MockTestInterface({ exam, questions, mockId, candidate, resume }: MockInterfaceProps) {
  const router = useRouter()
  const sections = useMemo(() => sectionsOf(questions), [questions])
  const [stage, setStage] = useState<'start' | 'test'>(resume ? 'test' : 'start')
  const [starting, setStarting] = useState(false)
  const [timeLeft, setTimeLeft] = useState(resume?.secondsLeft ?? exam.duration_minutes * 60)
  const [index, setIndex] = useState(() => Math.max(0, Math.min(resume?.progress?.index ?? 0, questions.length - 1)))
  const [answers, setAnswers] = useState<Record<string, string>>(resume?.answers ?? {})
  // Only what answers cannot tell us: visited and marked for review
  const [marks, setMarks] = useState<Record<string, Mark>>(
    () => resume?.progress?.marks ?? (questions[0] ? { [questions[0].id]: 'not_answered' } : {}),
  )
  const [saveState, setSaveState] = useState<SaveState>('saved')
  const [saveRetry, setSaveRetry] = useState(0)
  const [submitRetry, setSubmitRetry] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  // What the server already has; skips saving when nothing changed
  const lastSent = useRef(JSON.stringify([resume?.answers ?? {}, marks, index]))
  const warned = useRef(false)
  const hadSaveFailure = useRef(false)

  const statusOf = (i: number): QuestionStatus => {
    const id = questions[i].id
    const mark = marks[id]
    if (answers[id]) return mark === 'review' ? 'ans_and_review' : 'answered'
    return mark ?? 'not_visited'
  }

  // Coming back to an unfinished attempt. Deferred so the page-wide Toaster is listening first.
  useEffect(() => {
    if (!resume) return
    const kept = Object.keys(resume.answers).length
    const t = setTimeout(() => toast.info(`Resumed your test. ${kept} ${kept === 1 ? 'answer is' : 'answers are'} saved.`))
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Timer: counts down to a fixed deadline, so background tabs do not drift
  useEffect(() => {
    if (stage !== 'test') return
    const deadline = Date.now() + timeLeft * 1000
    const timer = setInterval(() => setTimeLeft(Math.max(0, Math.ceil((deadline - Date.now()) / 1000))), 500)
    return () => clearInterval(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage])

  useEffect(() => {
    if (stage !== 'test') return
    if (timeLeft === 0) {
      if (submitRetry === 0) toast.warning('Time is up. Submitting your answers.')
      handleSubmit()
    } else if (timeLeft <= 300 && !warned.current) {
      warned.current = true
      toast.warning('5 minutes left')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, timeLeft, submitRetry])

  // Save every change (answers, marks, current question), and retry while saving fails
  useEffect(() => {
    if (stage !== 'test') return
    const snapshot = JSON.stringify([answers, marks, index])
    if (snapshot === lastSent.current) return
    lastSent.current = snapshot
    setSaveState((s) => (s === 'retrying' ? s : 'saving'))

    const failed = () => {
      lastSent.current = ''
      hadSaveFailure.current = true
      setSaveState('retrying')
      setTimeout(() => setSaveRetry((n) => n + 1), RETRY_MS)
    }
    const saved = () => {
      if (hadSaveFailure.current) toast.success('Connection back. Your answers are saved.')
      hadSaveFailure.current = false
      setSaveState('saved')
    }
    saveAnswersAction(mockId, answers, { marks, index })
      .then((res) => (res.saved ? saved() : failed()))
      .catch(failed)
  }, [stage, answers, marks, index, saveRetry, mockId])

  // Warn before leaving only when something is not saved
  useEffect(() => {
    if (saveState === 'saved') return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [saveState])

  const handleStart = async () => {
    setStarting(true)
    try {
      const started = await startMockAction(mockId)
      if ('error' in started) {
        toast.error(started.error)
        return
      }
      // A second tab may have started this attempt already, so take over its progress too
      const startMarks = started.progress?.marks ?? marks
      const startIndex = Math.max(0, Math.min(started.progress?.index ?? 0, questions.length - 1))
      lastSent.current = JSON.stringify([started.answers, startMarks, startIndex])
      setAnswers(started.answers)
      setMarks(startMarks)
      setIndex(startIndex)
      setTimeLeft(started.secondsLeft)
      setStage('test')
    } catch {
      toast.error('Could not start the test. Check your connection.')
    } finally {
      setStarting(false)
    }
  }

  const goTo = (i: number) => {
    if (i < 0 || i >= questions.length) return
    const id = questions[i].id
    setMarks((m) => (m[id] ? m : { ...m, [id]: 'not_answered' }))
    setIndex(i)
  }

  const current = questions[index]
  const handleAnswer = (questionId: string, optionId: string) => setAnswers((a) => ({ ...a, [questionId]: optionId }))
  const handleSaveNext = () => {
    setMarks((m) => ({ ...m, [current.id]: 'not_answered' }))
    goTo(index + 1)
  }
  const handleReviewNext = () => {
    setMarks((m) => ({ ...m, [current.id]: 'review' }))
    goTo(index + 1)
  }
  const handleClear = () => {
    setAnswers((a) => Object.fromEntries(Object.entries(a).filter(([id]) => id !== current.id)))
    setMarks((m) => ({ ...m, [current.id]: 'not_answered' }))
  }

  const handleSubmit = async () => {
    if (isSubmitting) return
    setIsSubmitting(true)
    try {
      const result = await submitMockTestAction(mockId, answers)
      if ('error' in result) {
        toast.error(result.error)
        if (result.finished) router.replace('/dashboard/exams')
        else if (timeLeft === 0) setTimeout(() => setSubmitRetry((n) => n + 1), RETRY_MS)
        setIsSubmitting(false)
        return
      }
      toast.success('Test submitted.')
      router.replace(`/mocktest/attempt/${result.attemptId}/result`)
    } catch {
      toast.error('Could not submit. Check your connection.')
      if (timeLeft === 0) setTimeout(() => setSubmitRetry((n) => n + 1), RETRY_MS)
      setIsSubmitting(false)
    }
  }

  if (questions.length === 0) {
    return (
      <div className="grid min-h-dvh place-items-center bg-paper p-6">
        <div className="card max-w-sm p-8 text-center">
          <h1 className="heading text-2xl">This test has no questions yet</h1>
          <p className="mt-2 text-sm text-ink-2">Questions are still being added. Try another mock for now.</p>
          <Link href="/categories" className="btn btn-primary mt-6">Browse exams</Link>
        </div>
      </div>
    )
  }

  return (
    <>
      {stage === 'start' ? (
        <StartStage exam={exam} sections={sections} questionCount={questions.length} candidate={candidate} starting={starting} onStart={handleStart} />
      ) : (
        <TestStage
          exam={exam}
          questions={questions}
          sections={sections}
          candidate={candidate}
          index={index}
          answers={answers}
          statusOf={statusOf}
          timeLeft={timeLeft}
          saveState={saveState}
          onNavigate={goTo}
          onAnswer={handleAnswer}
          onSaveNext={handleSaveNext}
          onReviewNext={handleReviewNext}
          onClear={handleClear}
          onSubmit={handleSubmit}
        />
      )}

      {isSubmitting && (
        <div role="alertdialog" aria-live="assertive" className="fixed inset-0 z-[200] grid place-items-center bg-ink/60 p-6">
          <div className="card max-w-xs p-6 text-center">
            <p className="font-serif text-xl font-semibold">Submitting your test</p>
            <p className="mt-2 text-sm text-ink-2">Keep this tab open. Your result will open in a moment.</p>
          </div>
        </div>
      )}
    </>
  )
}
