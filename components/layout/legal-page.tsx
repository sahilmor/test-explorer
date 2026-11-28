interface Section { id: string; title: string; body: React.ReactNode }

export default function LegalPage({ title, intro, updated, sections }: { title: string; intro: string; updated: string; sections: Section[] }) {
  return (
    <div className="page py-12 sm:py-16">
      <p className="eyebrow">Legal</p>
      <h1 className="heading mt-2 text-4xl">{title}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-ink-2">{intro}</p>
      <p className="mt-2 text-sm text-ink-3">Last updated {updated}</p>

      <div className="mt-12 grid gap-12 lg:grid-cols-[220px_1fr]">
        <nav aria-label="On this page" className="lg:sticky lg:top-24 lg:self-start">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-3">On this page</p>
          <ol className="mt-3 space-y-2 text-sm">
            {sections.map((s) => <li key={s.id}><a href={`#${s.id}`} className="text-ink-2 hover:text-ink">{s.title}</a></li>)}
          </ol>
        </nav>
        <div className="max-w-2xl space-y-12">
          {sections.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <h2 className="font-serif text-2xl font-semibold">{s.title}</h2>
              <div className="mt-4 space-y-4 text-[16px] leading-8 text-ink-2 [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-ink">{s.body}</div>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
