'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { completeProfileAction } from '@/app/complete-profile/actions'
import ProfileFields from '@/components/forms/profile-fields'

type Profile = { full_name: string | null; phone: string | null; stream: string | null; state: string | null; city: string | null } | null

export default function CompleteProfileForm({ profile }: { profile: Profile }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    const result = await completeProfileAction(formData)
    if (result?.error) {
      toast.error(result.error)
      setLoading(false)
    } else {
      toast.success('Profile saved. Pick an exam to start.')
      router.push('/categories')
      router.refresh()
    }
  }

  return (
    <form action={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="full_name" className="label">Full name</label>
        <input id="full_name" name="full_name" type="text" required autoComplete="name" defaultValue={profile?.full_name ?? ''} className="field" />
      </div>
      <ProfileFields defaults={profile ?? {}} />
      <button type="submit" disabled={loading} className="btn btn-primary btn-lg w-full">{loading ? 'Saving...' : 'Continue'}</button>
    </form>
  )
}
