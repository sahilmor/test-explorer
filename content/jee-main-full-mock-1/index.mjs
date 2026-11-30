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
  // Estimated rank for a full mock. JEE Main 2025 marks against NTA percentile, from the table at
  // jee-rank-predictor.vercel.app (its bands match other published tables). The 46 to 50 band is missing
  // there and is filled in between its neighbours. Rank is worked out from the percentile for about 14 lakh candidates.
  ranks: {
    candidates: 1400000,
    byPercentile: [ // [lowest marks, highest marks, lowest percentile, highest percentile]
      [281, 300, 99.9989, 100],
      [271, 280, 99.9947, 99.9974],
      [260, 270, 99.9888, 99.9947],
      [241, 259, 99.9564, 99.9886],
      [222, 240, 99.9011, 99.9564],
      [201, 221, 99.7951, 99.9011],
      [180, 200, 99.5732, 99.7825],
      [161, 179, 99.2399, 99.5732],
      [141, 160, 98.7324, 99.2399],
      [120, 140, 96.9781, 98.7322],
      [100, 119, 96.0649, 96.9781],
      [81, 99, 93.4712, 96.0649],
      [71, 80, 91.8, 93.2],
      [61, 70, 87.0, 91.7],
      [51, 60, 82.0, 86.9],
      [46, 50, 69.0, 82.0],
      [36, 45, 58.0, 68.9],
      [31, 35, 47.0, 58.7],
      [21, 30, 32.0, 48.9],
      [11, 20, 17.0, 31.9],
      [-75, 10, 0, 16.9],
    ],
  },
  subjects: { Mathematics, Physics, Chemistry },
}
export default paper
