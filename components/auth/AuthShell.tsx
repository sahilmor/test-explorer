import Logo from '@/components/layout/logo'
import OmrRow from '@/components/layout/omr-row'

const points = [
  'Full-length mocks on the real exam pattern and timer',
  'Answers saved as you go, even if the page reloads',
  'Subject-wise scores and a full answer review',
]

export default function AuthShell({ title, subtitle, children, footer }: {
  title: string; subtitle?: string; children: React.ReactNode; footer?: React.ReactNode
}) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="hidden flex-col justify-between bg-deep p-12 text-deep-ink lg:flex">
        <Logo onDeep />
        <div>
          <OmrRow onDeep marked={1} label="Your answer" />
          <p className="display mt-8 text-5xl text-deep-ink">Practise the way the exam <em className="font-medium text-marigold">feels</em>.</p>
          <ul className="mt-10 space-y-4">
            {points.map((p) => (
              <li key={p} className="flex gap-4 text-base leading-7 text-deep-ink-2">
                <span aria-hidden="true" className="mt-3.5 h-px w-6 shrink-0 bg-marigold" />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-deep-ink-2">Free while we launch.</p>
      </aside>

      <div className="flex flex-col px-4 py-8 sm:px-8">
        <div className="lg:hidden"><Logo /></div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="display text-4xl">{title}</h1>
          {subtitle && <p className="mt-2 text-ink-2">{subtitle}</p>}
          <div className="card mt-8 p-6 sm:p-8">{children}</div>
          {footer && <div className="mt-8 border-t border-line pt-6 text-sm text-ink-2">{footer}</div>}
        </div>
      </div>
    </div>
  )
}
