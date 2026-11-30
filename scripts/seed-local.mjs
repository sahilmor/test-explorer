// Sample NEET content, plus test accounts on LOCAL Supabase.
// Local:  node --env-file=.env.local scripts/seed-local.mjs
// Online: node --env-file=.env.production.local scripts/seed-local.mjs --content-only  (no accounts)
import assert from 'node:assert/strict'
import { createClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const contentOnly = process.argv.includes('--content-only')
if (!contentOnly) assert.match(url, /^http:\/\/(127\.0\.0\.1|localhost)[:/]/, 'Refusing to create test accounts on a non-local database')
const db = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })
const ok = ({ data, error }) => { assert.ifError(error); return data }
const add = async (table, row) => ok(await db.from(table).insert(row).select().single())

// Local-only test accounts
const accounts = contentOnly ? [] : [
  ['admin@example.test', 'Local-admin-123', 'super_admin', 'Local Admin', 'Medical'],
  ['student@example.test', 'Local-student-123', 'student', 'Asha Verma', 'Medical'],
]
const existing = accounts.length ? ok(await db.auth.admin.listUsers()).users : []
for (const [email, password, role, name, stream] of accounts) {
  const user = existing.find((u) => u.email === email)
    ?? ok(await db.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: name, stream } })).user
  ok(await db.from('profiles').update({ role }).eq('id', user.id))
}

// NEET UG: 180 single-answer questions, 180 minutes, +4 / -1.
// Verify against the current NTA information bulletin before launch.
// [question, [A, B, C, D], index of correct option, explanation]
const questions = {
  Physics: [
    ['A body of mass 2 kg moves at 3 m/s. What is its kinetic energy?', ['6 J', '9 J', '12 J', '18 J'], 1, 'KE = ½mv² = ½ × 2 × 3² = 9 J.'],
    ['Resistors of 4 Ω and 12 Ω are connected in parallel. What is the equivalent resistance?', ['3 Ω', '8 Ω', '16 Ω', '48 Ω'], 0, 'For two resistors in parallel, R = R₁R₂ / (R₁ + R₂) = 48 / 16 = 3 Ω.'],
    ['What is the SI unit of magnetic flux?', ['Tesla', 'Weber', 'Henry', 'Gauss'], 1, 'Magnetic flux is measured in weber (Wb). Tesla is the unit of magnetic field, henry of inductance.'],
    ['Light enters glass of refractive index 1.5 from air. What is its speed in the glass? (c = 3 × 10⁸ m/s)', ['1.5 × 10⁸ m/s', '2 × 10⁸ m/s', '3 × 10⁸ m/s', '4.5 × 10⁸ m/s'], 1, 'v = c / n = 3 × 10⁸ / 1.5 = 2 × 10⁸ m/s.'],
    ['A simple pendulum has period T on Earth. What is its period on a planet where g is one quarter of Earth’s value?', ['T/2', 'T', '2T', '4T'], 2, 'T = 2π√(L/g). If g becomes g/4, the period becomes √4 = 2 times larger.'],
  ],
  Chemistry: [
    ['How many moles are there in 22 g of CO₂? (molar mass 44 g/mol)', ['0.25', '0.5', '1', '2'], 1, 'Moles = mass / molar mass = 22 / 44 = 0.5.'],
    ['What is the hybridisation of carbon in methane (CH₄)?', ['sp', 'sp²', 'sp³', 'sp³d'], 2, 'Carbon forms four equivalent sigma bonds in a tetrahedral arrangement, so it is sp³ hybridised.'],
    ['What is the pH of a 0.001 M HCl solution?', ['1', '2', '3', '11'], 2, 'HCl is a strong acid, so [H⁺] = 10⁻³ M and pH = −log(10⁻³) = 3.'],
    ['Which of these is a noble gas?', ['Nitrogen', 'Argon', 'Chlorine', 'Oxygen'], 1, 'Argon is in group 18, the noble gases.'],
    ['What is the IUPAC name of CH₃CH₂OH?', ['Methanol', 'Ethanol', 'Ethanal', 'Ethanoic acid'], 1, 'A two-carbon chain with an −OH group is ethanol.'],
  ],
  Botany: [
    ['Where do the light reactions of photosynthesis take place?', ['Stroma', 'Thylakoid membranes', 'Mitochondrial matrix', 'Cytoplasm'], 1, 'The light reactions run on the thylakoid membranes of the chloroplast. The Calvin cycle runs in the stroma.'],
    ['Which plant hormone closes stomata during water stress?', ['Auxin', 'Gibberellin', 'Abscisic acid', 'Cytokinin'], 2, 'Abscisic acid (ABA) is the stress hormone that triggers stomatal closure.'],
    ['Vascular bundles in a dicot stem are usually:', ['Closed and scattered', 'Conjoint, collateral and open', 'Radial', 'Conjoint, collateral and closed'], 1, 'Dicot stem bundles are conjoint, collateral and open (they have cambium), arranged in a ring.'],
    ['A plant has 2n = 24. How many chromosomes are in its gametes?', ['6', '12', '24', '48'], 1, 'Gametes are haploid (n), so they carry 24 / 2 = 12 chromosomes.'],
    ['Which bacterium fixes nitrogen in the root nodules of legumes?', ['Rhizobium', 'Azotobacter', 'Lactobacillus', 'Nitrosomonas'], 0, 'Rhizobium lives symbiotically in legume root nodules. Azotobacter fixes nitrogen while free-living.'],
  ],
  Zoology: [
    ['Which hormone do the beta cells of the islets of Langerhans secrete?', ['Glucagon', 'Insulin', 'Somatostatin', 'Thyroxine'], 1, 'Beta cells secrete insulin. Alpha cells secrete glucagon.'],
    ['What is the structural and functional unit of the kidney?', ['Neuron', 'Nephron', 'Alveolus', 'Sarcomere'], 1, 'Each kidney contains about a million nephrons, which filter blood and form urine.'],
    ['In humans, fertilisation normally takes place in the:', ['Uterus', 'Cervix', 'Ampullary region of the fallopian tube', 'Ovary'], 2, 'Fertilisation usually occurs in the ampulla of the fallopian tube.'],
    ['Which ABO blood group has neither A nor B antigens on red blood cells?', ['A', 'B', 'AB', 'O'], 3, 'Group O red cells carry neither antigen; the plasma has both anti-A and anti-B antibodies.'],
    ['What is the natural pacemaker of the human heart?', ['AV node', 'SA node', 'Bundle of His', 'Purkinje fibres'], 1, 'The sinoatrial (SA) node starts each heartbeat.'],
  ],
}

if (!ok(await db.from('courses').select('id').eq('slug', 'neet-ug')).length) {
  const category = await add('categories', { title: 'Medical Entrance', description: 'Exams for MBBS, BDS and other medical courses', order_index: 1 })
  const course = await add('courses', {
    category_id: category.id, slug: 'neet-ug', is_published: true, title: 'NEET UG',
    description: 'The national entrance exam for MBBS, BDS and AYUSH courses. 180 questions across Physics, Chemistry, Botany and Zoology in 3 hours.',
  })
  const mock = await add('mock_tests', {
    course_id: course.id, title: 'NEET UG Quick Test', description: 'Twenty questions across all four subjects in 20 minutes. Start without an account.',
    duration_minutes: 20, total_marks: 80, marks_correct: 4, marks_incorrect: -1, marks_unattempted: 0,
  })
  const blueprint = await add('mock_blueprints', { course_id: course.id, title: 'NEET UG Full Mock', total_duration_minutes: 180, total_marks: 720 })

  let position = 0
  for (const [subjectTitle, list] of Object.entries(questions)) {
    const subject = await add('subjects', { course_id: course.id, title: subjectTitle })
    ok(await db.from('mock_blueprint_items').insert({ blueprint_id: blueprint.id, subject_id: subject.id, question_count: 45 }))
    const bank = await add('question_banks', { subject_id: subject.id, title: `${subjectTitle} sample set` })
    for (const [i, [text, options, correct, explanation]] of list.entries()) {
      const q = await add('questions', { question_bank_id: bank.id, text, order_index: i + 1 })
      const saved = []
      for (const option of options) saved.push(await add('question_options', { question_id: q.id, text: option }))
      ok(await db.from('question_answer_keys').insert({ question_id: q.id, correct_option_id: saved[correct].id, explanation }))
      ok(await db.from('mock_test_questions').insert({ mock_test_id: mock.id, question_id: q.id, position: ++position }))
    }
  }
}
console.log(contentOnly ? 'Content ready' : 'Local seed ready')
