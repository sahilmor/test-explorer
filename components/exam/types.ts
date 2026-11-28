export type Option = { id: string; text: string }
export type Question = { id: string; text: string; direction?: string | null; subject: string; options: Option[] }
export type QuestionStatus = 'not_visited' | 'not_answered' | 'answered' | 'review' | 'ans_and_review'
export type SaveState = 'saved' | 'saving' | 'retrying'
export type Mark = 'not_answered' | 'review'
export type Confidence = 'sure' | 'half' | 'guess'
// Stored with the attempt (exam_attempts.progress). marks and index restore the palette on reload;
// confidence, time (seconds on each question) and first (seconds into the test at first visit) feed the strategy report.
export type Progress = {
  marks?: Record<string, Mark>
  index?: number
  confidence?: Record<string, Confidence>
  time?: Record<string, number>
  first?: Record<string, number>
}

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
