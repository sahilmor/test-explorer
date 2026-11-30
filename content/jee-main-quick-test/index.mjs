// JEE Main Quick Test: 15 original questions, 4 single-answer and 1 numerical per subject, in 36 minutes
// (the real paper's pace of 2.4 minutes a question). +4 / −1. No estimated rank: it is not the full paper.
const subject = (title, list) => [title, list]
const paper = {
  category: { title: 'Engineering Entrance', description: 'Exams for B.E. and B.Tech courses', order_index: 2 },
  course: { slug: 'jee-main', title: 'JEE Main', description: 'The national entrance exam for NITs, IIITs and other engineering colleges, and the qualifier for JEE Advanced. 75 questions across Mathematics, Physics and Chemistry in 3 hours.' },
  mock: {
    title: 'JEE Main Quick Test',
    description: 'Fifteen questions across Mathematics, Physics and Chemistry in 36 minutes, including one numerical answer per subject. Start without an account.',
    duration_minutes: 36, marks_correct: 4, marks_incorrect: -1,
  },
  pattern: { mcq: 4, numerical: 1 },
  subjects: Object.fromEntries([
    subject('Mathematics', [
      ['The number of onto functions from {1, 2, 3} to {a, b} is:', ['8', '6', '9', '2'], 1,
        'There are 2³ = 8 functions in all. Two of them send everything to a single element, so 8 − 2 = 6 are onto.'],
      ['∫ eˣ (sin x + cos x) dx equals:', ['eˣ cos x + C', 'eˣ (sin x − cos x) + C', 'eˣ sin x + C', '−eˣ cos x + C'], 2,
        'With f(x) = sin x, the integrand is eˣ(f + f\'), and ∫ eˣ(f + f\') dx = eˣ f + C.'],
      ['The line y = mx + 1 touches the parabola y² = 4x. The value of m is:', ['2', '1/2', '4', '1'], 3,
        'For y² = 4ax, y = mx + c is a tangent when c = a/m. Here a = 1 and c = 1, so m = 1.'],
      ['A fair coin is tossed three times. The probability of getting at least one head is:', ['7/8', '1/2', '3/8', '1/8'], 0,
        'P(no head) = (1/2)³ = 1/8, so P(at least one head) = 1 − 1/8 = 7/8.'],
      ['Find the number of distinct terms in the expansion of (x + y + z)⁴.', null, 15,
        'Each term is xᵃyᵇzᶜ with a + b + c = 4. The number of such triples is ⁶C₂ = 15.'],
    ]),
    subject('Physics', [
      ['A ball is thrown horizontally at 10 m/s from the top of a cliff 20 m high. It lands at a horizontal distance from the foot of the cliff of (g = 10 m/s²):', ['10 m', '20 m', '40 m', '14 m'], 1,
        'Time to fall 20 m: √(2 × 20/10) = 2 s. Horizontal distance = 10 × 2 = 20 m.'],
      ['Two 4 Ω resistors are joined in parallel across a 2 V ideal battery. The total power dissipated is:', ['4 W', '1 W', '0.5 W', '2 W'], 3,
        'The parallel pair is 2 Ω, so P = V²/R = 4/2 = 2 W.'],
      ['An ideal gas in an insulated container expands freely into a vacuum. Its temperature:', ['Rises', 'Falls', 'Stays the same', 'Depends on the starting pressure'], 2,
        'No heat enters (Q = 0) and no work is done against a vacuum (W = 0), so ΔU = 0. For an ideal gas U depends only on T, so T does not change.'],
      ['An electron and a proton have the same de Broglie wavelength. Which has more kinetic energy?', ['The electron', 'The proton', 'Both have the same kinetic energy', 'It depends on their charge'], 0,
        'The same wavelength means the same momentum p = h/λ. KE = p²/2m, so the lighter electron has more kinetic energy.'],
      ['A uniform wire of resistance 20 Ω is bent into a circle. Find the resistance, in ohms, between two diametrically opposite points.', null, 5,
        'Each half is 10 Ω, and the two halves are in parallel: 10 × 10/20 = 5 Ω.'],
    ]),
    subject('Chemistry', [
      ['4 g of H₂ reacts completely with excess oxygen. The number of moles of water formed is:', ['4', '0.5', '2', '1'], 2,
        '2H₂ + O₂ → 2H₂O. 4 g of H₂ is 2 mol, which gives 2 mol of water.'],
      ['Which of these has the highest boiling point?', ['Neopentane', 'n-Pentane', 'Isopentane', 'n-Butane'], 1,
        'The three pentanes have the same mass. The straight chain has the largest surface contact, so the strongest van der Waals forces. Butane is lighter.'],
      ['The oxidation state of chromium in K₂Cr₂O₇ is:', ['+7', '+3', '+4', '+6'], 3,
        '2(+1) + 2x + 7(−2) = 0 gives 2x = 12, so x = +6.'],
      ['Which reagent tells an aldehyde apart from a ketone?', ['Tollens\' reagent', 'Sodium bicarbonate solution', 'Ferric chloride solution', 'Lucas reagent'], 0,
        'Aldehydes reduce Tollens\' reagent to a silver mirror. Simple ketones do not.'],
      ['Find the number of unpaired electrons in a chromium atom (Z = 24) in its ground state.', null, 6,
        'Chromium is [Ar] 3d⁵ 4s¹, since a half-filled d subshell is extra stable. That is 5 + 1 = 6 unpaired electrons.'],
    ]),
  ]),
}
export default paper
