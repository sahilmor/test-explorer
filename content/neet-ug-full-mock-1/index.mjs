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
  // Estimated rank for a full mock. NEET UG 2025 marks against all-India rank, as published by ZyNerd
  // (zynerd.com/blogs/neet-marks-vs-rank) and consistent with Motion's 2025 rank and percentile table.
  // About 20.8 lakh candidates appeared; the percentile shown is worked out from that.
  ranks: {
    candidates: 2080000,
    byRank: [ // [lowest marks, highest marks, best rank, worst rank]
      [686, 720, 1, 1],
      [600, 685, 2, 1413],
      [550, 599, 1414, 12462],
      [500, 549, 12463, 52674],
      [450, 499, 52777, 122739],
      [400, 449, 122766, 211144],
      [350, 399, 211607, 317082],
      [300, 349, 317367, 444911],
      [250, 299, 444917, 603608],
      [200, 249, 603804, 803216],
      [113, 199, 803337, 1317215],
      [-180, 112, 1317216, 2080000],
    ],
  },
  subjects: { Physics, Chemistry, Botany, Zoology },
}
export default paper
