'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Info, Loader2 } from 'lucide-react' 
import { saveAnswersAction, startMockAction, submitMockTestAction } from './actions'
import { InstructionStage } from '@/components/exam/stages/InstructionStage'
import { ConsentStage } from '@/components/exam/stages/ConsentStage'
import { ResultReportModal } from '@/components/exam/modals/ResultReportModal'
import { TestStage } from '@/components/exam/stages/TestStage'
import { Question } from '@/components/exam/types'
import { toast } from 'sonner' 

interface MockInterfaceProps {
  exam: any
  questions: Question[]
  mockId: string
  user: any
  resume: { secondsLeft: number; answers: Record<string, string> } | null
}

const RETRY_MS = 5000
const answeredStatus = (answers: Record<string, string>) =>
  Object.fromEntries(Object.keys(answers).map(id => [id, 'answered']))

export default function MockTestInterface({ 
  exam, questions, mockId, user, resume
}: MockInterfaceProps) {
  const router = useRouter()
  const [stage, setStage] = useState<'instructions' | 'consent' | 'test' | 'report'>(resume ? 'test' : 'instructions')
  const [timeLeft, setTimeLeft] = useState(resume?.secondsLeft ?? exam.duration_minutes * 60)
  const [currentQIndex, setCurrentQIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>(resume?.answers ?? {}) 
  const [questionStatus, setQuestionStatus] = useState<Record<string, string>>(() => answeredStatus(resume?.answers ?? {})) 
  const [unsaved, setUnsaved] = useState(false)
  const [saveRetry, setSaveRetry] = useState(0)
  const [submitRetry, setSubmitRetry] = useState(0)
  const lastSent = useRef(JSON.stringify(resume?.answers ?? {}))
  const [reportData, setReportData] = useState<any>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [reviewUrl, setReviewUrl] = useState<string | undefined>(undefined)

  // -- Timer: counts down to a fixed deadline, so background tabs do not drift --
  useEffect(() => {
    if (stage !== 'test') return
    const deadline = Date.now() + timeLeft * 1000
    const timer = setInterval(() => {
      setTimeLeft(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)))
    }, 500)
    return () => clearInterval(timer)
  }, [stage])

  // Runs in a fresh render, so it submits the current answers
  useEffect(() => {
    if (stage === 'test' && timeLeft === 0) handleSubmit()
  }, [stage, timeLeft, submitRetry])

  // -- Save every change, and retry while saving fails --
  useEffect(() => {
    if (stage !== 'test') return
    const snapshot = JSON.stringify(answers)
    if (snapshot === lastSent.current) return
    lastSent.current = snapshot

    const failed = () => {
      lastSent.current = ''
      setUnsaved(true)
      setTimeout(() => setSaveRetry(n => n + 1), RETRY_MS)
    }
    saveAnswersAction(mockId, answers)
      .then(({ saved }) => saved ? setUnsaved(false) : failed())
      .catch(failed)
  }, [stage, answers, saveRetry])

  const handleStart = async () => {
    try {
      const started = await startMockAction(mockId)
      if ('error' in started) {
        toast.error(started.error)
        return
      }
      lastSent.current = JSON.stringify(started.answers)
      setAnswers(started.answers)
      setQuestionStatus(answeredStatus(started.answers))
      setTimeLeft(started.secondsLeft)
      setStage('test')
    } catch {
      toast.error('Could not start the test. Check your connection.')
    }
  }

  // -- Handlers --
  const handleAnswer = (qId: string, optId: string) => {
    setAnswers(prev => ({ ...prev, [qId]: optId }))
  }

  const handleSaveNext = () => {
    const isAnswered = !!answers[questions[currentQIndex].id]
    setQuestionStatus(prev => ({ ...prev, [questions[currentQIndex].id]: isAnswered ? 'answered' : 'not_answered' }))
    if (currentQIndex < questions.length - 1) setCurrentQIndex(prev => prev + 1)
  }

  const handleReviewNext = () => {
    const isAnswered = !!answers[questions[currentQIndex].id]
    setQuestionStatus(prev => ({ ...prev, [questions[currentQIndex].id]: isAnswered ? 'ans_and_review' : 'review' }))
    if (currentQIndex < questions.length - 1) setCurrentQIndex(prev => prev + 1)
  }

  const handleClear = () => {
    const newAnswers = { ...answers }
    delete newAnswers[questions[currentQIndex].id]
    setAnswers(newAnswers)
    setQuestionStatus(prev => ({ ...prev, [questions[currentQIndex].id]: 'not_answered' }))
  }

  // -- Submission Logic --
  const handleSubmit = async () => {
    if (isSubmitting) return
    setIsSubmitting(true)

    try {
      const result = await submitMockTestAction(mockId, answers)
      
      if ('error' in result) {
        toast.error(result.error)
        if (result.finished) router.push('/dashboard/exams')
        else if (timeLeft === 0) setTimeout(() => setSubmitRetry(n => n + 1), RETRY_MS)
        return
      }

      // 1. Review link for the report
      setReviewUrl(`/mocktest/attempt/${result.attemptId}/review`)

      // 2. Set Report Data (Including Rank Prediction)
      setReportData({
        examTitle: result.title || 'Test Result',
        sections: result.sections || [],
        score: result.score ?? 0,            
        totalMarks: result.totalMarks ?? 0,
        correctCount: result.correct ?? 0,
        incorrectCount: result.incorrect ?? 0,
        unattemptedCount: result.unattempted ?? 0,
        timeTaken: result.timeTaken,
        // ✅ NEW: Capture Rank Data from Action
        predictedRank: result.predictedRank,
        predictedPercentile: result.predictedPercentile
      })
  
      setStage('report')
    } catch (error) {
      console.error("Submission failed", error)
      toast.error("Failed to submit exam.")
      if (timeLeft === 0) setTimeout(() => setSubmitRetry(n => n + 1), RETRY_MS)
    } finally {
      setIsSubmitting(false)
    }
  }

  // -- Empty State --
  if (!questions || questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 font-sans">
        <div className="bg-white p-8 rounded shadow-md text-center max-w-md">
          <div className="w-16 h-16 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Info className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">No Questions Found</h2>
          <button onClick={() => router.back()} className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 font-bold">Go Back</button>
        </div>
      </div>
    )
  }

  return (
    <>
      {isSubmitting && (
        <div className="fixed inset-0 z-[200] bg-black/50 backdrop-blur-sm flex items-center justify-center text-white">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-10 h-10 animate-spin" />
            <p className="font-bold text-lg">Submitting...</p>
          </div>
        </div>
      )}

      {stage === 'test' && unsaved && (
        <p role="status" className="fixed bottom-2 left-1/2 z-[150] -translate-x-1/2 rounded bg-red-700 px-4 py-2 text-sm font-bold text-white">
          Your latest answers are not saved yet. Retrying. Check your connection.
        </p>
      )}

      {stage === 'instructions' && (
        <InstructionStage onNext={() => setStage('consent')} user={user} />
      )}

      {stage === 'consent' && (
        <ConsentStage 
          exam={exam} 
          user={user} 
          onPrev={() => setStage('instructions')} 
          onStart={handleStart} 
        />
      )}

      {stage === 'test' && (
        <TestStage 
          exam={exam}
          questions={questions}
          user={user}
          currentQIndex={currentQIndex}
          answers={answers}
          questionStatus={questionStatus}
          timeLeft={timeLeft}
          onNavigate={setCurrentQIndex}
          onAnswer={handleAnswer}
          onSaveNext={handleSaveNext}
          onReviewNext={handleReviewNext}
          onClear={handleClear}
          onSubmit={handleSubmit}
        />
      )}

      {stage === 'report' && reportData && (
        <ResultReportModal 
          examTitle={reportData.examTitle}
          sections={reportData.sections}
          score={reportData.score}
          totalMarks={reportData.totalMarks}
          correctCount={reportData.correctCount}
          incorrectCount={reportData.incorrectCount}
          unattemptedCount={reportData.unattemptedCount}
          timeTaken={reportData.timeTaken}
          reviewUrl={reviewUrl} 
          // ✅ NEW: Pass Rank Data to Modal
          predictedRank={reportData.predictedRank}
          predictedPercentile={reportData.predictedPercentile}
          onClose={() => router.push('/dashboard/exams')} 
        />
      )}
    </>
  )
}