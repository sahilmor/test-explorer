'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { login } from '@/app/auth/actions'
import AuthShell from '@/components/auth/AuthShell'
import PasswordField from '@/components/forms/password-field'
import GoogleSignIn from '@/components/auth/GoogleSignIn'
import ResendConfirmation from '@/components/auth/ResendConfirmation'
import Captcha, { CAPTCHA_ON, CAPTCHA_WAIT } from '@/components/auth/Captcha'

export default function LoginPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [round, setRound] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [unconfirmedEmail, setUnconfirmedEmail] = useState<string | null>(null)
  // Only used inside click handlers, never rendered, so reading it once is hydration-safe
  const [next] = useState(() => (typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('next')))

  const handleSubmit = async (formData: FormData) => {
    setLoading(true)
    setError(null)
    setUnconfirmedEmail(null)
    // The server accepts only paths inside this site
    formData.set('redirectTo', next ?? '')

    if (CAPTCHA_ON && !formData.get('captchaToken')) { setError(CAPTCHA_WAIT); setLoading(false); return }
    const result = await login(formData)
    setRound((r) => r + 1) // the token is used up either way
    if (result && 'error' in result) {
      setError(result.error || 'Login failed')
      if ('unconfirmed' in result) setUnconfirmedEmail(String(formData.get('email')))
      setLoading(false)
    } else if (result?.redirectUrl) {
      toast.success('Logged in.')
      router.push(result.redirectUrl)
      router.refresh()
    }
  }

  return (
    <AuthShell
      title="Log in"
      subtitle="Welcome back. Pick up where you left off."
      footer={<>New here? <Link href="/signup" className="link">Create a free account</Link></>}
    >
      <div className="space-y-5">
        <GoogleSignIn next={next} />
        <form action={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="email" className="label">Email</label>
            <input id="email" name="email" type="email" required autoComplete="email" className="field" />
          </div>
          <PasswordField />
          <div className="text-right text-sm">
            <Link href="/forgot-password" className="link">Forgot password?</Link>
          </div>
          <Captcha round={round} />
          {error && <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p>}
          {unconfirmedEmail && <ResendConfirmation email={unconfirmedEmail} />}
          <button type="submit" disabled={loading} className="btn btn-primary btn-lg w-full">{loading ? 'Logging in...' : 'Log in'}</button>
        </form>
      </div>
    </AuthShell>
  )
}
