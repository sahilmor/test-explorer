// NEET UG pattern (NTA, 2025 onward): 180 compulsory single-answer questions, 45 per subject, 180 minutes, +4 / −1, 720 marks.
import Physics from './physics.mjs'
import Chemistry from './chemistry.mjs'
import Botany from './botany.mjs'
import Zoology from './zoology.mjs'

const paper = {
  category: { title: 'Medical Entrance', description: 'Exams for MBBS, BDS and other medical courses', order_index: 1 },
  course: { slug: 'neet-ug', title: 'NEET UG', description: 'The national entrance exam for MBBS, BDS and AYUSH courses. 180 questions across Physics, Chemistry, Botany and Zoology in 3 hours.' },
  mock: {
    title: 'NEET UG Full Mock 1',
    description: 'A full-length paper in the current NTA pattern: 180 questions, 3 hours, +4 for a correct answer and −1 for a wrong one.',
    duration_minutes: 180, marks_correct: 4, marks_incorrect: -1,
  },
  pattern: { mcq: 45, numerical: 0 },
  subjects: { Physics, Chemistry, Botany, Zoology },
}
export default paper
