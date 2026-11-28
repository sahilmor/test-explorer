import Link from 'next/link'

// The mark is a filled answer-sheet bubble
export function LogoMark({ className = '' }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`grid h-8 w-8 place-items-center rounded-full bg-brand font-serif text-[15px] font-semibold text-brand-ink ring-[1.5px] ring-brand ring-offset-2 ring-offset-paper ${className}`}>
      T
    </span>
  )
}

export default function Logo({ href = '/', onDeep = false }: { href?: string; onDeep?: boolean }) {
  return (
    <Link href={href} className={`inline-flex items-center gap-3 ${onDeep ? 'text-deep-ink' : 'text-ink'}`}>
      <LogoMark className={onDeep ? 'bg-marigold text-deep ring-marigold ring-offset-deep' : ''} />
      <span className="whitespace-nowrap font-serif text-[19px] font-semibold tracking-[-0.01em]">
        Test <em className={`font-medium ${onDeep ? 'text-marigold' : 'text-brand'}`}>Explorer</em>
      </span>
    </Link>
  )
}
