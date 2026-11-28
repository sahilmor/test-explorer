'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { signup } from '@/app/auth/actions'
import AuthShell from '@/components/auth/AuthShell'
import ProfileFields from '@/components/forms/profile-fields'
import PasswordField from '@/components/forms/password-field'

interface SignupFormProps {
  redirectTo?: string
  prefilledEmail?: string
}

export default function SignupForm({ redirectTo, prefilledEmail }: SignupFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)
    try {
      const result = await signup(formData)
      if (result?.error) {
        setError(result.error)
        setLoading(false)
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

  return (
    <AuthShell
      title="Create your account"
      subtitle="Free to join. Your first mock is a few minutes away."
      footer={<>Already have an account? <Link href="/login" className="link">Log in</Link></>}
    >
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
    </AuthShell>
  )
}
