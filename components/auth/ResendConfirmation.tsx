'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { resendConfirmation } from '@/app/auth/actions'

// guest: the link that turns a guest into an account is an email-change confirmation
export default function ResendConfirmation({ email, guest }: { email: string; guest?: boolean }) {
  const [sending, setSending] = useState(false)

  const resend = async () => {
    setSending(true)
    const result = await resendConfirmation(email, guest)
    if ('error' in result) toast.error(result.error)
    else toast.success(`Confirmation email sent again to ${email}.`)
    setSending(false)
  }

  return (
    <button type="button" onClick={resend} disabled={sending} className="btn btn-secondary w-full">
      {sending ? 'Sending...' : 'Resend confirmation email'}
    </button>
  )
}
