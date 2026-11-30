// JEE Main Paper 1 pattern (NTA, 2025 onward): 75 compulsory questions. Each subject has 20 single-answer
// questions (Section A) and 5 numerical-answer questions (Section B). 180 minutes, +4 / −1 in both sections, 300 marks.
import Mathematics from './mathematics.mjs'
import Physics from './physics.mjs'
import Chemistry from './chemistry.mjs'

const paper = {
  category: { title: 'Engineering Entrance', description: 'Exams for B.E. and B.Tech courses', order_index: 2 },
  course: { slug: 'jee-main', title: 'JEE Main', description: 'The national entrance exam for NITs, IIITs and other engineering colleges, and the qualifier for JEE Advanced. 75 questions across Mathematics, Physics and Chemistry in 3 hours.' },
  mock: {
    title: 'JEE Main Full Mock 1',
    description: 'A full-length Paper 1 in the current NTA pattern: 75 questions with 5 numerical answers per subject, 3 hours, +4 for a correct answer and −1 for a wrong one.',
    duration_minutes: 180, marks_correct: 4, marks_incorrect: -1,
  },
  pattern: { mcq: 20, numerical: 5 },
  subjects: { Mathematics, Physics, Chemistry },
}
export default paper
