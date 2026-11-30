const faqs = [
  { q: 'Is it free?', a: 'Yes. Every mock is free for every student. There is nothing to pay and no card to enter.' },
  { q: 'Do I need an account?', a: 'No. Start any mock as a guest. When you finish, sign up to save the result, your answer review and your mistakes deck.' },
  { q: 'Do mocks follow the real exam pattern?', a: 'Each mock uses the exam’s number of questions, time limit and marking. For NEET UG that is 180 questions in 3 hours. For JEE Main it is 75 questions in 3 hours, 15 of them answered by typing a number. Both give +4 for a correct answer and −1 for a wrong one.' },
  { q: 'What if my internet drops or the page reloads?', a: 'Each answer is saved as you pick it, and the timer keeps running from when you started. Open the test again to carry on where you stopped.' },
  { q: 'Can I retake a mock?', a: 'Yes. Every attempt stays in My attempts with its result and full answer review.' },
  { q: 'How is the estimated rank worked out?', a: 'We compare your score with the 2025 results. For NEET UG we use the published table of marks against all-India rank from NEET UG 2025, when about 20.8 lakh students sat the paper, and show the rank range students with your score got. For JEE Main we use the 2025 table of marks against NTA percentile, then turn the percentile into a rank for about 14 lakh candidates. It only appears for full-length mocks, because a shorter test cannot be compared with the real paper. Treat it as a rough guide: our paper is not the real one, and ranks for the same marks move every year with difficulty and the number of candidates.' },
]

export default function FAQ() {
  return (
    <section id="faq" className="page py-16 sm:py-24" aria-labelledby="faq-heading">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <p className="eyebrow">Questions</p>
          <h2 id="faq-heading" className="display mt-4 text-4xl sm:text-5xl">Before you <em className="font-medium text-brand">start</em>.</h2>
        </div>
        <div className="divide-y divide-line border-y border-line">
          {faqs.map((item, i) => (
            <details key={item.q} open={i === 0} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif text-xl font-semibold">
                {item.q}
                <span aria-hidden="true" className="bubble h-8 w-8 border-line-strong text-base text-ink-2 group-open:hidden">+</span>
                <span aria-hidden="true" className="bubble bubble-filled hidden h-8 w-8 text-base group-open:grid">&minus;</span>
              </summary>
              <p className="mt-3 max-w-2xl leading-7 text-ink-2">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
