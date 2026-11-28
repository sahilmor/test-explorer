export type Option = { id: string; text: string }
export type Question = { id: string; text: string; direction?: string | null; subject: string; options: Option[] }
export type QuestionStatus = 'not_visited' | 'not_answered' | 'answered' | 'review' | 'ans_and_review'
export type SaveState = 'saved' | 'saving' | 'retrying'
export type Mark = 'not_answered' | 'review'
// Stored with the attempt so a reload resumes on the same question with the same palette
export type Progress = { marks?: Record<string, Mark>; index?: number }

export interface ExamData {
  title: string
  duration_minutes: number
  total_marks: number
  marks_correct: number
  marks_incorrect: number
  marks_unattempted: number
  course_id?: string
}

export interface Section { subject: string; start: number; end: number }
