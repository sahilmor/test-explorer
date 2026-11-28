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

interface SignupFormProps {
  redirectTo?: string
  prefilledEmail?: string
}

export default function SignupForm({ redirectTo, prefilledEmail }: SignupFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [confirmEmail, setConfirmEmail] = useState<string | null>(null)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)
    try {
      const result = await signup(formData)
      if (result?.error) {
        setError(result.error)
        setLoading(false)
      } else if (result?.confirmEmail) {
        toast.success('Account created. Confirm your email to log in.')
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
        subtitle="One step left before your first mock."
        footer={<>Confirmed it already? <Link href="/login" className="link">Log in</Link></>}
      >
        <div className="space-y-5">
          <div role="status" className="rounded-md border border-brand/40 bg-brand-soft px-4 py-3 text-[15px] leading-7 text-ink">
            We sent a confirmation link to <strong className="break-all">{confirmEmail}</strong>. Open it to activate your account, then log in.
          </div>
          <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-6 text-ink-2">
            <li>Open the email from Test Explorer. Check spam or promotions if it is not in your inbox.</li>
            <li>Press <strong>Confirm my email</strong>. You are logged in straight away.</li>
          </ol>
          <ResendConfirmation email={confirmEmail} />
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Free to join. Your first mock is a few minutes away."
      footer={<>Already have an account? <Link href="/login" className="link">Log in</Link></>}
    >
      <div className="space-y-5">
      <GoogleSignIn next={redirectTo} />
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
