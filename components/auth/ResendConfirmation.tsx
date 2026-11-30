'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { resendConfirmation } from '@/app/auth/actions'
import Captcha, { CAPTCHA_ON, CAPTCHA_WAIT } from './Captcha'

// guest: the link that turns a guest into an account is an email-change confirmation
export default function ResendConfirmation({ email, guest }: { email: string; guest?: boolean }) {
  const [sending, setSending] = useState(false)
  const [token, setToken] = useState('')
  const [round, setRound] = useState(0)

  const resend = async () => {
    if (CAPTCHA_ON && !token) return toast.error(CAPTCHA_WAIT)
    setSending(true)
    const result = await resendConfirmation(email, guest, token)
    setRound((r) => r + 1)
    if ('error' in result) toast.error(result.error)
    else toast.success(`Confirmation email sent again to ${email}.`)
    setSending(false)
  }

  return (
    <>
    <Captcha onToken={setToken} round={round} />
    <button type="button" onClick={resend} disabled={sending} className="btn btn-secondary w-full">
      {sending ? 'Sending...' : 'Resend confirmation email'}
    </button>
    </>
  )
}
