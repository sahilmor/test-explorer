'use client'

import { useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { forgotPassword } from '@/app/auth/actions'
import AuthShell from '@/components/auth/AuthShell'
import Captcha, { readCaptcha } from '@/components/auth/Captcha'

export default function ForgotPasswordForm({ expired }: { expired: boolean }) {
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(expired ? 'That reset link is invalid or has expired. Request a new one.' : null)

  const handleSubmit = async (formData: FormData) => {
    setLoading(true)
    setError(null)
    const captcha = await readCaptcha()
    if (captcha.error) { setError(captcha.error); setLoading(false); return }
    if (captcha.token) formData.set('captchaToken', captcha.token)
    const result = await forgotPassword(formData)
    if (result?.error) setError(result.error)
    else {
      setSent(true)
      toast.success('Reset link sent. Check your email.')
    }
    setLoading(false)
  }

  return (
    <AuthShell
      title={sent ? 'Check your email' : 'Reset your password'}
      subtitle={sent ? 'If an account exists for that address, a reset link is on its way. The link works once.' : 'Enter your email and we will send you a link to choose a new password.'}
      footer={<Link href="/login" className="link">Back to log in</Link>}
    >
      {!sent && (
        <form action={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="email" className="label">Email</label>
            <input id="email" name="email" type="email" required autoComplete="email" className="field" />
          </div>
          <Captcha />
          {error && <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p>}
          <button type="submit" disabled={loading} className="btn btn-primary btn-lg w-full">{loading ? 'Sending...' : 'Send reset link'}</button>
        </form>
      )}
    </AuthShell>
  )
}
