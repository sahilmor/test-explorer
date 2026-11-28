export interface MarkingScheme { correct: number; incorrect: number; unattempted: number }

export function scoreAnswers(
  questions: { id: string; subject: string; options: { id: string; is_correct: boolean }[] }[],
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
    else if (q.options.some(o => o.is_correct && o.id === selected)) { correct++; subject.correct++; points = marks.correct }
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
