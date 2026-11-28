'use client'

import { useEffect, useId, useRef } from 'react'

interface Props {
  title: string
  onClose: () => void
  children: React.ReactNode
  footer?: React.ReactNode
  wide?: boolean
}

// Native <dialog>: traps focus, closes on Escape, restores focus when closed
export function ExamDialog({ title, onClose, children, footer, wide }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => { ref.current?.showModal() }, [])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby={titleId}
      className={`m-auto w-[calc(100%-2rem)] ${wide ? 'max-w-3xl' : 'max-w-lg'} rounded-lg border border-line bg-surface p-0 text-ink shadow-xl backdrop:bg-ink/50`}
    >
      <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
        <h2 id={titleId} className="font-serif text-lg font-semibold">{title}</h2>
        <button type="button" onClick={() => ref.current?.close()} className="btn btn-ghost btn-sm">Close</button>
      </div>
      <div className="max-h-[65dvh] overflow-y-auto px-5 py-5">{children}</div>
      {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-4">{footer}</div>}
    </dialog>
  )
}
