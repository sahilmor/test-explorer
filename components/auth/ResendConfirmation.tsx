'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { resendConfirmation } from '@/app/auth/actions'
import Captcha, { readCaptcha } from './Captcha'

// guest: the link that turns a guest into an account is an email-change confirmation
export default function ResendConfirmation({ email, guest }: { email: string; guest?: boolean }) {
  const [sending, setSending] = useState(false)

  const resend = async () => {
    setSending(true)
    const captcha = await readCaptcha('resend-captcha')
    if (captcha.error) { toast.error(captcha.error); setSending(false); return }
    const result = await resendConfirmation(email, guest, captcha.token)
    if ('error' in result) toast.error(result.error)
    else toast.success(`Confirmation email sent again to ${email}.`)
    setSending(false)
  }

  return (
    <>
    <Captcha id="resend-captcha" />
    <button type="button" onClick={resend} disabled={sending} className="btn btn-secondary w-full">
      {sending ? 'Sending...' : 'Resend confirmation email'}
    </button>
    </>
  )
}
