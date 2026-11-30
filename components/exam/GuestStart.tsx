'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { startMockAction } from '@/app/mocktest/actions'
import { StartStage } from './stages/StartStage'
import Captcha, { readCaptcha } from '@/components/auth/Captcha'
import type { ExamData, Section } from './types'

// The instructions screen for a visitor with no account. Begin makes them a guest and starts the clock;
// the refreshed page then opens the running test.
export default function GuestStart(props: { mockId: string; exam: ExamData; sections: Section[]; questionCount: number; numerical: boolean }) {
  const { mockId, ...stage } = props
  const router = useRouter()
  const [starting, setStarting] = useState(false)

  const start = async () => {
    setStarting(true)
    const captcha = await readCaptcha('guest-captcha')
    if (captcha.error) { toast.error(captcha.error); setStarting(false); return }
    const result = await startMockAction(mockId, captcha.token)
    if ('error' in result) {
      toast.error(result.error)
      setStarting(false)
      if (result.needsAccount) router.push(`/signup?next=/mocktest/${mockId}`)
      return
    }
    router.refresh()
  }

  return (
    <>
      <StartStage {...stage} candidate="Guest" starting={starting} onStart={start} />
      {/* Only shows if Cloudflare asks this visitor to tick a box */}
      <div className="fixed inset-x-0 bottom-4 z-50 flex justify-center"><Captcha id="guest-captcha" /></div>
    </>
  )
}
