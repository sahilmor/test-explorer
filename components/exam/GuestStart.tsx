'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { startMockAction } from '@/app/mocktest/actions'
import { StartStage } from './stages/StartStage'
import Captcha, { CAPTCHA_ON, CAPTCHA_WAIT } from '@/components/auth/Captcha'
import type { ExamData, Section } from './types'

// The instructions screen for a visitor with no account. Begin makes them a guest and starts the clock;
// the refreshed page then opens the running test.
export default function GuestStart(props: { mockId: string; exam: ExamData; sections: Section[]; questionCount: number; numerical: boolean }) {
  const { mockId, ...stage } = props
  const router = useRouter()
  const [starting, setStarting] = useState(false)
  const [token, setToken] = useState('')
  const [round, setRound] = useState(0)

  const start = async () => {
    if (CAPTCHA_ON && !token) return toast.error(CAPTCHA_WAIT)
    setStarting(true)
    const result = await startMockAction(mockId, token)
    if ('error' in result) {
      toast.error(result.error)
      setStarting(false)
      setRound((r) => r + 1)
      if (result.needsAccount) router.push(`/signup?next=/mocktest/${mockId}`)
      return
    }
    router.refresh()
  }

  return (
    <>
      <StartStage {...stage} candidate="Guest" starting={starting} onStart={start} />
      {/* Only shows if Cloudflare asks this visitor to tick a box */}
      <div className="fixed inset-x-0 bottom-4 z-50 flex justify-center"><Captcha onToken={setToken} round={round} /></div>
    </>
  )
}
