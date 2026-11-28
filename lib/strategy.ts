// Exam strategy: how sure the student was (confidence tags) and how they spent the time.
// Pure functions, shared by the result page, the mistakes deck and the WhatsApp summary.
import type { Confidence, Progress } from '../components/exam/types.ts'

export type Marks = { correct: number; incorrect: number }
export type QuestionLite = { id: string; subject: string; options: { id: string; is_correct: boolean }[] }
export type Outcome = 'correct' | 'wrong' | 'skipped'

export const outcomeOf = (q: QuestionLite, answers: Record<string, string>): Outcome => {
  const chosen = answers[q.id]
  if (!chosen) return 'skipped'
  return q.options.find((o) => o.id === chosen)?.is_correct ? 'correct' : 'wrong'
}

// With +4 / -1 a guess pays off when it is right more than 1 time in 5
export const breakEven = (m: Marks) => Math.abs(m.incorrect) / (m.correct + Math.abs(m.incorrect))

export type LevelStats = { answered: number; correct: number; wrong: number; net: number; accuracy: number }
export type ConfidenceReport = {
  tagged: number
  levels: Record<Confidence | 'untagged', LevelStats>
  breakEven: number
  sureWrong: string[]
  // Advice on 50-50 answers and pure guesses, null when there are too few to judge
  halfAdvice: 'keep' | 'stop' | null
  guessAdvice: 'keep' | 'stop' | null
}

const MIN_TO_JUDGE = 3

export function confidenceReport(questions: QuestionLite[], answers: Record<string, string>, confidence: Progress['confidence'] = {}, m: Marks): ConfidenceReport {
  const empty = (): LevelStats => ({ answered: 0, correct: 0, wrong: 0, net: 0, accuracy: 0 })
  const levels = { sure: empty(), half: empty(), guess: empty(), untagged: empty() }
  const sureWrong: string[] = []
  for (const q of questions) {
    const outcome = outcomeOf(q, answers)
    if (outcome === 'skipped') continue
    const level = confidence?.[q.id] ?? 'untagged'
    const l = levels[level]
    l.answered++
    if (outcome === 'correct') { l.correct++; l.net += m.correct } else { l.wrong++; l.net += m.incorrect }
    if (level === 'sure' && outcome === 'wrong') sureWrong.push(q.id)
  }
  for (const l of Object.values(levels)) l.accuracy = l.answered ? l.correct / l.answered : 0
  const be = breakEven(m)
  const advice = (l: LevelStats) => (l.answered < MIN_TO_JUDGE ? null : l.accuracy > be ? 'keep' : 'stop')
  return {
    tagged: levels.sure.answered + levels.half.answered + levels.guess.answered,
    levels,
    breakEven: be,
    sureWrong,
    halfAdvice: advice(levels.half),
    guessAdvice: advice(levels.guess),
  }
}

export type SubjectTime = {
  subject: string; seconds: number; questions: number; opened: number
  correct: number; wrong: number; skipped: number; marks: number; marksPerMinute: number
}
export type TimeReport = {
  hasData: boolean
  subjects: SubjectTime[]
  order: string[]            // subjects in the order the student first reached them
  unopened: number           // questions never opened
  sinks: { id: string; number: number; subject: string; seconds: number; outcome: Outcome }[]
  suggestedOrder: string[]   // highest marks per minute first
}

export function timeReport(questions: QuestionLite[], answers: Record<string, string>, progress: Progress = {}, m: Marks): TimeReport {
  const time = progress.time ?? {}
  const first = progress.first ?? {}
  const bySubject = new Map<string, SubjectTime & { firstAt: number }>()
  const sinks: TimeReport['sinks'] = []
  let unopened = 0

  questions.forEach((q, i) => {
    const s = bySubject.get(q.subject) ?? { subject: q.subject, seconds: 0, questions: 0, opened: 0, correct: 0, wrong: 0, skipped: 0, marks: 0, marksPerMinute: 0, firstAt: Infinity }
    const outcome = outcomeOf(q, answers)
    const spent = time[q.id] ?? 0
    const opened = first[q.id] !== undefined || spent > 0
    s.questions++
    s.seconds += spent
    if (opened) s.opened++
    else unopened++
    if (first[q.id] !== undefined) s.firstAt = Math.min(s.firstAt, first[q.id])
    if (outcome === 'correct') { s.correct++; s.marks += m.correct }
    else if (outcome === 'wrong') { s.wrong++; s.marks += m.incorrect }
    else s.skipped++
    if (outcome !== 'correct' && spent > 0) sinks.push({ id: q.id, number: i + 1, subject: q.subject, seconds: spent, outcome })
    bySubject.set(q.subject, s)
  })

  const list = [...bySubject.values()]
  for (const s of list) s.marksPerMinute = s.seconds > 0 ? s.marks / (s.seconds / 60) : 0
  const totalSeconds = list.reduce((n, s) => n + s.seconds, 0)

  return {
    hasData: totalSeconds > 0,
    subjects: list.map((s) => ({ subject: s.subject, seconds: s.seconds, questions: s.questions, opened: s.opened, correct: s.correct, wrong: s.wrong, skipped: s.skipped, marks: s.marks, marksPerMinute: s.marksPerMinute })),
    order: list.filter((s) => s.firstAt !== Infinity).sort((a, b) => a.firstAt - b.firstAt).map((s) => s.subject),
    unopened,
    sinks: sinks.sort((a, b) => b.seconds - a.seconds).slice(0, 3),
    suggestedOrder: list.filter((s) => s.seconds > 0).sort((a, b) => b.marksPerMinute - a.marksPerMinute).map((s) => s.subject),
  }
}

// One line for WhatsApp and similar short summaries
export function topTip(c: ConfidenceReport, t: TimeReport): string {
  if (c.guessAdvice === 'stop') return `Pure guesses cost you ${Math.abs(c.levels.guess.net)} marks. Skip a question unless you can rule out an option.`
  if (c.sureWrong.length >= 2) return `${c.sureWrong.length} answers you were sure of were wrong. Revise those topics first.`
  if (t.unopened >= 5) return `You never opened ${t.unopened} questions. Move on faster from the hard ones.`
  if (c.guessAdvice === 'keep') return `Your guesses earned ${c.levels.guess.net} marks. Keep guessing when you can rule out an option.`
  return 'Open your result to see where your marks went.'
}
