export interface MarkingScheme { correct: number; incorrect: number; unattempted: number }
// answer is set for numerical questions (no options); the student's answer is the number they typed
export type Gradable = { options: { id: string; is_correct: boolean }[]; answer?: number | null }

export const isRight = (q: Gradable, chosen: string) =>
  q.answer != null ? chosen.trim() !== '' && Math.abs(Number(chosen) - q.answer) < 1e-9 : q.options.some((o) => o.is_correct && o.id === chosen)

export function scoreAnswers(
  questions: (Gradable & { id: string; subject: string })[],
  answers: Record<string, string>,
  marks: MarkingScheme,
) {
  let score = 0, correct = 0, incorrect = 0, unattempted = 0
  const subjects: Record<string, { total: number; score: number; correct: number; incorrect: number; unattempted: number }> = {}

  for (const q of questions) {
    const subject = (subjects[q.subject] ??= { total: 0, score: 0, correct: 0, incorrect: 0, unattempted: 0 })
    const selected = answers[q.id]
    let points: number
    if (!selected) { unattempted++; subject.unattempted++; points = marks.unattempted }
    else if (isRight(q, selected)) { correct++; subject.correct++; points = marks.correct }
    else { incorrect++; subject.incorrect++; points = marks.incorrect }
    score += points
    subject.score += points
    subject.total += marks.correct
  }

  return {
    score, correct, incorrect, unattempted,
    totalMarks: questions.length * marks.correct,
    sections: Object.entries(subjects).map(([subject, s]) => ({ subject, ...s })),
  }
}
