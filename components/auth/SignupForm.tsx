'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { signup } from '@/app/auth/actions'
import AuthShell from '@/components/auth/AuthShell'
import ProfileFields from '@/components/forms/profile-fields'
import PasswordField from '@/components/forms/password-field'
import GoogleSignIn from '@/components/auth/GoogleSignIn'
import ResendConfirmation from '@/components/auth/ResendConfirmation'
import Captcha, { CAPTCHA_ON, CAPTCHA_WAIT } from '@/components/auth/Captcha'

interface SignupFormProps {
  redirectTo?: string
  prefilledEmail?: string
  // Took tests as a guest: signing up keeps them
  guest?: boolean
}

export default function SignupForm({ redirectTo, prefilledEmail, guest }: SignupFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [round, setRound] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [confirmEmail, setConfirmEmail] = useState<string | null>(null)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)
    try {
    if (CAPTCHA_ON && !formData.get('captchaToken')) { setError(CAPTCHA_WAIT); setLoading(false); return }
      const result = await signup(formData)
    setRound((r) => r + 1) // the token is used up either way
      if (result?.error) {
        setError(result.error)
        setLoading(false)
      } else if (result?.confirmEmail) {
        toast.success(guest ? 'Almost done. Confirm your email to save your results.' : 'Account created. Confirm your email to log in.')
        setConfirmEmail(result.email)
      } else if (result?.redirectUrl) {
        toast.success('Account created. Welcome to Test Explorer.')
        router.push(result.redirectUrl)
        router.refresh()
      }
    } catch {
      setError('Something went wrong. Try again.')
      setLoading(false)
    }
  }

  if (confirmEmail) {
    return (
      <AuthShell
        title="Confirm your email"
        subtitle={guest ? 'One step left to save your results.' : 'One step left before your first mock.'}
        footer={guest ? undefined : <>Confirmed it already? <Link href="/login" className="link">Log in</Link></>}
      >
        <div className="space-y-5">
          <div role="status" className="rounded-md border border-brand/40 bg-brand-soft px-4 py-3 text-[15px] leading-7 text-ink">
            We sent a confirmation link to <strong className="break-all">{confirmEmail}</strong>. {guest ? 'Open it to save the tests you took to your new account.' : 'Open it to activate your account, then log in.'}
          </div>
          <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-6 text-ink-2">
            <li>Open the email from Test Explorer. Check spam or promotions if it is not in your inbox.</li>
            <li>Press <strong>{guest ? 'Confirm email' : 'Confirm my email'}</strong>. You are logged in straight away.</li>
          </ol>
          <ResendConfirmation email={confirmEmail} guest={guest} />
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title={guest ? 'Save your results' : 'Create your account'}
      subtitle={guest ? 'Create a free account to keep the tests you took as a guest, with their answer review and your mistakes deck.' : 'Free for every student. Your first mock is a few minutes away.'}
      footer={<>Already have an account? <Link href="/login" className="link">Log in</Link></>}
    >
      <div className="space-y-5">
      <GoogleSignIn next={redirectTo} guest={guest} />
      <form action={handleSubmit} className="space-y-5">
        {redirectTo && <input type="hidden" name="redirectTo" value={redirectTo} />}
        <div>
          <label htmlFor="fullName" className="label">Full name</label>
          <input id="fullName" name="fullName" type="text" required autoComplete="name" className="field" />
        </div>
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" name="email" type="email" required autoComplete="email" defaultValue={prefilledEmail} readOnly={!!prefilledEmail} className="field" />
        </div>
        <ProfileFields />
        <PasswordField autoComplete="new-password" hint="At least 8 characters." />
        <Captcha round={round} />
        {error && <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p>}
        <button type="submit" disabled={loading} className="btn btn-primary btn-lg w-full">{loading ? 'Creating account...' : 'Create account'}</button>
        <p className="text-center text-xs text-ink-3">
          By creating an account you agree to our <Link href="/terms" className="underline">terms</Link> and <Link href="/privacy" className="underline">privacy policy</Link>.
        </p>
      </form>
      </div>
    </AuthShell>
  )
}
