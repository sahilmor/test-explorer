'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'

// Google sends the user back to /auth/callback, which signs them in and asks new users to finish their profile.
// guest: link Google to the guest's anonymous account instead, so the tests they took stay theirs.
export default function GoogleSignIn({ next, guest }: { next?: string | null; guest?: boolean }) {
  const [loading, setLoading] = useState(false)

  const signIn = async () => {
    setLoading(true)
    const unavailable = () => {
      toast.error('Google sign-in is not available right now. Use your email instead.')
      setLoading(false)
    }
    // A disabled provider is not an error here: Supabase would open a raw 400 page. Ask its public settings first.
    const settings = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! },
    }).then((r) => r.json()).catch(() => null)
    if (!settings?.external?.google) return unavailable()

    const redirectTo = `${window.location.origin}/auth/callback${next ? `?next=${encodeURIComponent(next)}` : ''}`
    const auth = createClient().auth
    const { error } = guest
      ? await auth.linkIdentity({ provider: 'google', options: { redirectTo } })
      : await auth.signInWithOAuth({ provider: 'google', options: { redirectTo } })
    if (error) unavailable()
  }

  return (
    <>
      <button type="button" onClick={signIn} disabled={loading} className="btn btn-secondary btn-lg w-full">
        {loading ? 'Opening Google...' : 'Continue with Google'}
      </button>
      <div className="flex items-center gap-3 text-xs uppercase tracking-[0.14em] text-ink-3" aria-hidden="true">
        <span className="h-px flex-1 bg-line" />or<span className="h-px flex-1 bg-line" />
      </div>
    </>
  )
}
