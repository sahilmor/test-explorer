'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { updateProfileAction } from './actions'
import ProfileFields from '@/components/forms/profile-fields'

type Profile = {
  full_name: string | null; phone: string | null; stream: string | null; state: string | null; city: string | null
  whatsapp_opt_in?: boolean; parent_phone?: string | null; parent_whatsapp_opt_in?: boolean
} | null

// whatsapp: the WhatsApp section shows only once WHATSAPP_TOKEN is set
export default function ProfileForm({ profile, email, whatsapp }: { profile: Profile; email?: string; whatsapp?: boolean }) {
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (formData: FormData) => {
    setLoading(true)
    const result = await updateProfileAction(formData)
    if (result && 'error' in result) toast.error(result.error)
    else toast.success('Profile saved')
    setLoading(false)
  }

  // onSubmit, not action: a form action clears every field when the save fails
  return (
    <form onSubmit={(e) => { e.preventDefault(); handleSubmit(new FormData(e.currentTarget)) }} className="space-y-5">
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

      {whatsapp && (
      <fieldset className="rounded-lg border border-line p-4 sm:p-5">
        <legend className="px-1 font-serif text-lg font-semibold">WhatsApp updates</legend>
        <label className="flex items-start gap-3 text-[15px] leading-6">
          <input type="checkbox" name="whatsappOptIn" defaultChecked={!!profile?.whatsapp_opt_in} className="mt-1 h-4 w-4 accent-brand" />
          <span>Send my result and one strategy tip to my phone number above on WhatsApp after each mock.</span>
        </label>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="parentPhone" className="label">Parent&apos;s WhatsApp number (optional)</label>
            <input id="parentPhone" name="parentPhone" type="tel" inputMode="tel" placeholder="98765 43210" defaultValue={profile?.parent_phone ?? ''} className="field" />
          </div>
        </div>
        <label className="mt-3 flex items-start gap-3 text-[15px] leading-6">
          <input type="checkbox" name="parentOptIn" defaultChecked={!!profile?.parent_whatsapp_opt_in} className="mt-1 h-4 w-4 accent-brand" />
          <span>Send my parent a weekly progress report every Sunday. They have agreed to receive it.</span>
        </label>
        <p className="hint mt-3">Turn either off here at any time.</p>
      </fieldset>
      )}

      <div className="flex justify-end">
        <button type="submit" disabled={loading} className="btn btn-primary">{loading ? 'Saving...' : 'Save changes'}</button>
      </div>
    </form>
  )
}
