'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { startMistakesMockAction } from '@/app/mocktest/actions'

export default function StartMistakesMock({ className = 'btn btn-primary', label = 'Start a mistakes mock' }: { className?: string; label?: string }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  const start = async () => {
    setBusy(true)
    const result = await startMistakesMockAction().catch(() => ({ error: 'Could not start. Check your connection.' }))
    if ('error' in result) {
      toast.error(result.error)
      setBusy(false)
      return
    }
    router.push(`/mocktest/${result.mockId}`)
  }

  return (
    <button type="button" onClick={start} disabled={busy} className={className}>
      {busy ? 'Building your mock...' : label}
    </button>
  )
}
