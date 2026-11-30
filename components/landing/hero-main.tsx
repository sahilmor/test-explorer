import Image from 'next/image'
import Link from 'next/link'

// Sat 5 Dec 2026, 00:00 Pacific
const phLive = () => Date.now() >= Date.parse('2026-12-05T08:00:00Z')

// quickTestId: the NEET UG quick test, which anyone can start without an account
export default function HeroMain({ quickTestId }: { quickTestId?: string }) {
  const facts = [['180', 'Questions'], ['3 h', 'Duration'], ['720', 'Max marks'], ['+4 / −1', 'Marking']]

  return (
    <section className="overflow-hidden border-b border-line">
      <div className="page grid items-center gap-14 py-14 sm:py-20 lg:grid-cols-[1fr_1.12fr] lg:py-24">
        <div>
          <p className="eyebrow">NEET UG and JEE Main mock tests</p>
          <h1 className="display mt-5 text-[2.75rem] sm:text-6xl lg:text-[4.1rem]">
            Sit a full NEET or JEE Main mock <em className="font-medium text-brand">before</em> the real one.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-ink-2">
            The same number of questions, the same timer and the same marking as exam day. Your score arrives the moment you submit, with every mark accounted for.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/categories" className="btn btn-primary btn-lg px-7">Start a free mock</Link>
            {quickTestId && <Link href={`/mocktest/${quickTestId}`} className="btn btn-secondary btn-lg">Try a 20-question NEET quick test</Link>}
          </div>
          <p className="mt-4 text-[15px] text-ink-2"><strong className="font-semibold text-ink">Free for every student.</strong> No account needed to start.</p>
          {/* Product Hunt's own badge; the post is private until launch day, so it appears from then */}
          {phLive() && (
            <a href="https://www.producthunt.com/posts/test-explorer?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-test-explorer" target="_blank" rel="noopener noreferrer" className="mt-6 inline-block">
              {(['light', 'dark'] as const).map((theme) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={theme} src={`https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1336880&theme=${theme}`} alt="Test Explorer on Product Hunt" width={250} height={54} className={theme === 'light' ? 'dark:hidden' : 'hidden dark:block'} />
              ))}
            </a>
          )}

          <div className="card-flat mt-10 max-w-lg overflow-hidden">
            <p className="border-b border-dashed border-line-strong bg-paper px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-3">NEET UG paper</p>
            <dl className="grid grid-cols-4 divide-x divide-line">
              {facts.map(([value, label]) => (
                <div key={label} className="px-2 py-3 text-center sm:px-3">
                  <dd className="whitespace-nowrap font-serif text-xl font-semibold tabular-nums sm:text-2xl">{value}</dd>
                  <dt className="mt-0.5 text-xs text-ink-3">{label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <figure>
          <div className="relative">
            <div aria-hidden="true" className="absolute inset-0 translate-x-3 translate-y-3 rounded-lg bg-deep sm:translate-x-5 sm:translate-y-5" />
            <div className="relative overflow-hidden rounded-lg border border-line-strong bg-surface shadow-card">
              <Image src="/screens/test-screen.png" alt="The Test Explorer test screen: a question with four options, the timer and the question palette" width={800} height={500} priority className="h-auto w-full" />
            </div>
          </div>
          <figcaption className="mt-9 text-sm text-ink-3">The actual test screen, mid-mock.</figcaption>
        </figure>
      </div>
    </section>
  )
}
