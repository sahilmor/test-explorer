import { NextResponse, type NextRequest } from 'next/server'
import type { EmailOtpType } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { getSafeInternalPath } from '@/lib/security/internal-redirect'

type Supabase = Awaited<ReturnType<typeof createClient>>

// Where a freshly signed-in user lands. Google sign-ups have no stream yet, so they finish their profile first.
async function landing(supabase: Supabase, userId: string, next: string | null, notice: string) {
  const { data: profile } = await supabase.from('profiles').select('role, stream').eq('id', userId).single()
  const path = !profile?.stream
    ? '/complete-profile'
    : next ?? (profile.role === 'super_admin' ? '/dashboard/admin' : '/categories')
  return `${path}${path.includes('?') ? '&' : '?'}notice=${notice}`
}

// Opened from Google sign-in and from every auth email (see supabase/templates).
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams
  const go = (path: string) => NextResponse.redirect(new URL(path, request.url))
  const next = getSafeInternalPath(params.get('next'))
  const supabase = await createClient()

  // Google returns ?code= on success and ?error= when the user cancels
  if (params.get('error')) return go('/login?notice=google-failed')
  const code = params.get('code')
  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)
    if (error) return go('/login?notice=google-failed')
    return go(await landing(supabase, data.user.id, next, 'google-signed-in'))
  }

  // Email links. Reset emails sent before this change had no type.
  const tokenHash = params.get('token_hash')
  const type = (params.get('type') ?? 'recovery') as EmailOtpType
  if (tokenHash) {
    const { data, error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
    if (!error && data.user) {
      if (type === 'recovery' || type === 'invite') return go('/update-password')
      if (type === 'email_change') {
        // A guest who signed up: their account is now permanent, with their attempts
        if (data.user.user_metadata?.guest_signup) {
          await supabase.auth.updateUser({ data: { guest_signup: null } })
          return go(await landing(supabase, data.user.id, '/dashboard/exams', 'results-saved'))
        }
        return go('/profile?notice=email-changed')
      }
      return go(await landing(supabase, data.user.id, next, 'email-confirmed'))
    }
  }

  return go(type === 'recovery' ? '/forgot-password?error=expired' : '/login?notice=link-expired')
}
