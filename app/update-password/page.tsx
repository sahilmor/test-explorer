'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import AuthShell from '@/components/auth/AuthShell'
import PasswordField from '@/components/forms/password-field'

export default function UpdatePasswordPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleUpdate = async (formData: FormData) => {
    setLoading(true)
    setError(null)
    const { error } = await createClient().auth.updateUser({ password: String(formData.get('password')) })
    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      toast.success('Password updated.')
      router.push('/dashboard')
    }
  }

  return (
    <AuthShell title="Choose a new password" subtitle="Use at least 8 characters.">
      <form action={handleUpdate} className="space-y-5">
        <PasswordField label="New password" autoComplete="new-password" />
        {error && <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p>}
        <button type="submit" disabled={loading} className="btn btn-primary btn-lg w-full">{loading ? 'Saving...' : 'Save password'}</button>
      </form>
    </AuthShell>
  )
}
