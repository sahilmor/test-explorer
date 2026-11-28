'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { updateProfileAction } from './actions'
import ProfileFields from '@/components/forms/profile-fields'

type Profile = { full_name: string | null; phone: string | null; stream: string | null; state: string | null; city: string | null } | null

export default function ProfileForm({ profile, email }: { profile: Profile; email?: string }) {
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (formData: FormData) => {
    setLoading(true)
    const result = await updateProfileAction(formData)
    if (result && 'error' in result) toast.error(result.error)
    else toast.success('Profile saved')
    setLoading(false)
  }

  return (
    <form action={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="fullName" className="label">Full name</label>
          <input id="fullName" name="fullName" type="text" required autoComplete="name" defaultValue={profile?.full_name ?? ''} className="field" />
        </div>
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" type="email" value={email ?? ''} disabled className="field" />
          <p className="hint">Email cannot be changed here.</p>
        </div>
      </div>
      <ProfileFields defaults={profile ?? {}} />
      <div className="flex justify-end">
        <button type="submit" disabled={loading} className="btn btn-primary">{loading ? 'Saving...' : 'Save changes'}</button>
      </div>
    </form>
  )
}
